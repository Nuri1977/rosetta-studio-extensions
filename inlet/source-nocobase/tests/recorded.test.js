'use strict';
// End to end against recorded NocoBase answers (tests/recorded/nocobaseApi.js,
// sample data written by hand in the shape of NocoBase's HTTP API
// documentation, not captured from a real app): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new and a changed record and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNocobaseApi, ORIGIN } = require('./recorded/nocobaseApi');
const connector = require('../main');

const api = createNocobaseApi();

runRecordedApiSuite({
  name: 'NocoBase',
  type: 'source-nocobase',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://nocobase.example.com/api/ ', api_key: ` ${api.key} `, collections: ' orders ' },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /NocoBase refused the API key \(Your session has expired\. Please sign in again\.\)/,
  streams: ['users', 'roles', 'collections', 'records'],
  first: { users: 1, roles: 2, collections: 1, records: 450 },
  // Every stream is read whole again, with the new record.
  second: { users: 1, roles: 2, collections: 1, records: 451 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/orders:list' && r.query.get('page') === '3'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.records WHERE collection = 'orders'"), 451);
    const [r] = await warehouse("SELECT json_extract_string(data, '$.status') AS s, json_extract(data, '$.total')::INTEGER AS t FROM raw.records WHERE id = '1'");
    assert.deepEqual({ ...r }, { s: 'refunded', t: 10 });
  },
});
