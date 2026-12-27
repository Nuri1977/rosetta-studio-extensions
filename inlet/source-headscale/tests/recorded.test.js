'use strict';
// End to end against recorded Headscale answers (tests/recorded/headscaleApi.js,
// sample data written by hand in the shape of Headscale's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new node and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHeadscaleApi, ORIGIN } = require('./recorded/headscaleApi');
const connector = require('../main');

const api = createHeadscaleApi();

runRecordedApiSuite({
  name: 'Headscale',
  type: 'source-headscale',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Headscale refused the API key/,
  streams: ['nodes', 'users', 'api_keys', 'pre_auth_keys'],
  first: { nodes: 3, users: 2, api_keys: 1, pre_auth_keys: 1 },
  // Every stream is read whole each time.
  second: { nodes: 4, users: 2, api_keys: 1, pre_auth_keys: 1 },
  after: async ({ warehouse }) => {
    const [n] = await warehouse("SELECT user_name, online, approved_routes->>'$[0]' AS r, strftime(created_at, '%Y-%m-%dT%H:%M:%S') AS t FROM raw.nodes WHERE id = '2'");
    assert.deepEqual(n, { user_name: 'alice', online: true, r: '10.0.0.0/24', t: '2026-09-02T09:00:00' });
    const [k] = await warehouse("SELECT user_name, reusable FROM raw.pre_auth_keys WHERE id = '1'");
    assert.deepEqual(k, { user_name: 'alice', reusable: true });
    const cols = await warehouse("SELECT column_name FROM information_schema.columns WHERE table_name = 'pre_auth_keys' AND column_name = 'key'");
    assert.equal(cols.length, 0);
  },
});
