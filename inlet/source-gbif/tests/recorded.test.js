'use strict';
// End to end against recorded GBIF answers (tests/recorded/gbifApi.js, sample
// data written by hand in the shape of the GBIF API documentation, not
// captured from the real service): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a newly processed occurrence and a second, incremental sync. The occurrences
// are built around today, so the day windows are the same whenever the test
// runs.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGbifApi, ORIGIN } = require('./recorded/gbifApi');
const connector = require('../main');

const DAY = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createGbifApi(today);

runRecordedApiSuite({
  name: 'GBIF',
  type: 'source-gbif',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { country: ' mk ', dataset_keys: api.dataset, taxon_keys: '212', start_date: new Date(today - 6 * DAY).toISOString().slice(0, 10) },
  streams: ['occurrences', 'datasets', 'organizations', 'taxa'],
  first: { occurrences: 665, datasets: 1, organizations: 7, taxa: 1 },
  second: { occurrences: 2, datasets: 1, organizations: 7, taxa: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/occurrence/search' && r.query.get('offset') === '600' && r.query.get('datasetKey') === api.dataset), 'pages with offset and filters by dataset');
    assert.equal(await n('SELECT count(*) AS n FROM raw.occurrences'), 666);
    const [o] = await warehouse('SELECT taxon_class, taxon_order, dataset_key, decimal_latitude, individual_count, issues FROM raw.occurrences WHERE key = 4000001001');
    assert.deepEqual({ ...o, issues: JSON.parse(o.issues) }, { taxon_class: 'Aves', taxon_order: 'Passeriformes', dataset_key: api.dataset, decimal_latitude: 41.99, individual_count: 3n, issues: ['COORDINATE_ROUNDED'] });
  },
});
