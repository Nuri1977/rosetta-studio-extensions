'use strict';
// End to end against a recorded Socrata SODA API (tests/recorded/socrataApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from a real portal): check, discover, a first sync into a DuckDB warehouse,
// then a changed row and a new one and a second sync that reads only rows
// changed since the saved time. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSocrataApi, ORIGIN, ID } = require('./recorded/socrataApi');
const connector = require('../main');

const api = createSocrataApi();

runRecordedApiSuite({
  name: 'Socrata',
  type: 'source-socrata',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { domain: 'https://data.example.gov/', dataset_id: ID.toUpperCase() },
  badConfig: { domain: 'data.example.gov', dataset_id: 'nope-0000' },
  badMessage: /There is no dataset nope-0000 on data.example.gov/,
  streams: ['rows', 'dataset', 'catalog'],
  first: { rows: 3, dataset: 1, catalog: 2 },
  second: { rows: 3, dataset: 1, catalog: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT row_id, updated_at::VARCHAR AS u, data FROM raw.rows WHERE row_id = 'row-1' ORDER BY u");
    assert.equal(JSON.parse(rows.at(-1).data).fee, '150');
    const [d] = await warehouse('SELECT name, rows_updated_at::VARCHAR AS r FROM raw.dataset LIMIT 1');
    assert.equal(d.name, 'Building Permits');
  },
});
