'use strict';
// End to end against recorded PocketBase answers (tests/recorded/pocketbaseApi.js,
// sample data written by hand in the shape of PocketBase's API docs, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// record and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPocketbaseApi, ORIGIN } = require('./recorded/pocketbaseApi');
const connector = require('../main');

const api = createPocketbaseApi();

runRecordedApiSuite({
  name: 'PocketBase',
  type: 'source-pocketbase',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://pb.example.com/ ', token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /PocketBase refused the superuser token \(The request requires valid record authorization token\.\)/,
  streams: ['collections', 'records'],
  first: { collections: 2, records: 431 },
  // Every stream is read whole again, with the new record.
  second: { collections: 2, records: 432 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/collections/notes/records' && r.query.get('page') === '3'));
    assert.ok(!requests.some((r) => r.path.includes('_superusers')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.records WHERE collection = 'notes'"), 431);
    const [r] = await warehouse("SELECT json_extract_string(data, '$.title') AS t, CAST(updated AS VARCHAR) LIKE '2026-02-02%' AS ok FROM raw.records WHERE id = 'note00000000000'");
    assert.deepEqual({ ...r }, { t: 'Note 0', ok: true });
  },
});
