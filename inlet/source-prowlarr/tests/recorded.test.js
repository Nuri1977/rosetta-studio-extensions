'use strict';
// End to end against recorded Prowlarr answers (tests/recorded/prowlarrApi.js,
// sample data written by hand in the shape of Prowlarr's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new indexer, history event and tag, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createProwlarrApi, ORIGIN } = require('./recorded/prowlarrApi');
const connector = require('../main');

const api = createProwlarrApi();

runRecordedApiSuite({
  name: 'Prowlarr',
  type: 'source-prowlarr',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Prowlarr refused the API key/,
  streams: ['indexers', 'history', 'applications', 'download_clients', 'tags'],
  first: { indexers: 2, history: 101, applications: 1, download_clients: 1, tags: 2 },
  // History reads newest first and stops at the saved date; the rest is read whole.
  second: { indexers: 3, history: 2, applications: 1, download_clients: 1, tags: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/history' && r.query.get('page') === '2'));
    const [h] = await warehouse("SELECT query, source, elapsed_time::INTEGER AS e, successful FROM raw.history WHERE id = 5");
    assert.deepEqual(h, { query: 'film 5', source: 'Radarr', e: 105, successful: false });
    const [n] = await warehouse('SELECT COUNT(*)::INTEGER AS n, MAX(id)::INTEGER AS last FROM raw.history');
    assert.deepEqual(n, { n: 102, last: 102 });
  },
});
