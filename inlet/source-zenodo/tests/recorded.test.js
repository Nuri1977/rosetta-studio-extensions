'use strict';
// End to end against recorded Zenodo answers (tests/recorded/zenodoApi.js,
// sample data written by hand in the shape of the Zenodo REST API
// documentation, not captured from the real service): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a record is updated and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createZenodoApi, ORIGIN } = require('./recorded/zenodoApi');
const connector = require('../main');

const api = createZenodoApi();

runRecordedApiSuite({
  name: 'Zenodo',
  type: 'source-zenodo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { community: ' https://zenodo.org/communities/Recorded-Lab/ ', token: ` ${api.token} `, start_date: '2025-12-01' },
  badConfig: { query: 'glacier', token: 'wrong' },
  badMessage: /Zenodo refused the access token \(The server could not verify/,
  streams: ['records', 'record_files', 'community', 'my_depositions'],
  first: { records: 60, record_files: 90, community: 1, my_depositions: 4 },
  second: { records: 2, record_files: 3, community: 1, my_depositions: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/communities/recorded-lab/records' && r.query.get('q') === 'updated:[2025-12-01 TO *]' && r.query.get('sort') === 'updated-asc'), 'searches the community from the start date');
    assert.equal(await n('SELECT count(*) AS n FROM raw.records'), 60);
    const [r] = await warehouse('SELECT downloads, creators, license, title FROM raw.records WHERE id = 10002');
    assert.deepEqual({ ...r, creators: JSON.parse(r.creators) }, { downloads: 999n, creators: ['Doe, Sample', 'Roe, Example'], license: 'cc-by-4.0', title: 'Sample dataset 2' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.record_files WHERE key = 'README.md'"), 30);
  },
});
