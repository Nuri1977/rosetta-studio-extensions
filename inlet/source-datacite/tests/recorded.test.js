'use strict';
// End to end against recorded DataCite answers
// (tests/recorded/dataciteApi.js, sample data written by hand in the shape of
// the DataCite REST API documentation, not captured from the real service):
// check, discover, a first sync into a DuckDB warehouse (two cursor pages,
// and one rate limit answer on the way), then a changed and a new DOI record
// and a second, incremental sync from the last change day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDataCiteApi, ORIGIN } = require('./recorded/dataciteApi');
const connector = require('../main');

const DAY = 86400000;
const now = Date.now();
const api = createDataCiteApi(now);

runRecordedApiSuite({
  name: 'DataCite',
  type: 'source-datacite',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { client_ids: 'Sample.Repo', start_date: new Date(now - 30 * DAY).toISOString().slice(0, 10) },
  badConfig: { start_date: '2026-01-01' },
  badMessage: /repository IDs, member IDs or a search/,
  streams: ['dois', 'clients'],
  first: { dois: 1500, clients: 1 },
  second: { dois: 3, clients: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/dois' && r.query.get('page[cursor]') === '1000'), 'follows the next link');
    assert.equal(await n('SELECT count(*) AS n FROM raw.dois'), 1501);
    const [d] = await warehouse("SELECT title, resource_type_general, publication_year, client_id, provider_id FROM raw.dois WHERE id = '10.5072/sample.8'");
    assert.deepEqual({ ...d }, { title: 'Sample dataset 8', resource_type_general: 'Software', publication_year: 2026n, client_id: 'sample.repo', provider_id: 'sample' });
  },
});
