'use strict';
// End to end against recorded Meilisearch answers (tests/recorded/meilisearchApi.js,
// sample data written by hand in the shape of Meilisearch's API reference, not
// captured from a real instance): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// index and task, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMeilisearchApi, ORIGIN } = require('./recorded/meilisearchApi');
const connector = require('../main');

const api = createMeilisearchApi();

runRecordedApiSuite({
  name: 'Meilisearch',
  type: 'source-meilisearch',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Meilisearch refused the API key \(The provided API key is invalid\.\)/,
  streams: ['indexes', 'index_stats', 'tasks', 'keys'],
  first: { indexes: 2, index_stats: 2, tasks: 101, keys: 2 },
  // Tasks read again from a day before the last one saved (24 of them, as
  // they may have changed status) plus the new one; the rest is read whole.
  second: { indexes: 3, index_stats: 3, tasks: 25, keys: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/tasks' && r.query.get('from') === '1'));
    const [s] = await warehouse("SELECT number_of_documents::INTEGER AS n, is_indexing FROM raw.index_stats WHERE index_uid = 'movies'");
    assert.deepEqual(s, { n: 19547, is_indexing: false });
    const keyCols = await warehouse("SELECT column_name FROM information_schema.columns WHERE table_schema = 'raw' AND table_name = 'keys' AND column_name = 'key'");
    assert.deepEqual(keyCols, []);
  },
});
