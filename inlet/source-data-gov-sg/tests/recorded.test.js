'use strict';
// End to end against recorded data.gov.sg APIs (tests/recorded/dataGovSgApi.js,
// sample data written by hand in the shape of the documented APIs, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse that pages through the catalog until the last page, then a
// new dataset and a new row and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDataGovSgApi, ORIGIN, META } = require('./recorded/dataGovSgApi');
const connector = require('../main');

const api = createDataGovSgApi();

runRecordedApiSuite({
  name: 'data.gov.sg',
  type: 'source-data-gov-sg',
  connector,
  api: { origins: { [ORIGIN]: api.action, [META]: api.meta }, advance: api.advance },
  config: { dataset_ids: 'd_aaa111' },
  streams: ['datasets', 'collections', 'dataset_rows'],
  first: { datasets: 3, collections: 1, dataset_rows: 2 },
  second: { datasets: 4, collections: 1, dataset_rows: 3 },
  after: async ({ warehouse }) => {
    const [r] = await warehouse("SELECT data->>'town' AS town FROM raw.dataset_rows WHERE row_id = 3");
    assert.equal(r.town, 'CLEMENTI');
    const [d] = await warehouse("SELECT last_updated_at::VARCHAR AS t FROM raw.datasets WHERE dataset_id = 'd_bbb222'");
    assert.equal(d.t, '2026-12-21 02:00:00+00');
  },
});
