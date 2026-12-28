'use strict';
// End to end against recorded Motive answers (tests/recorded/motiveApi.js,
// sample data written by hand in the shape of Motive's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMotiveApi, ORIGIN } = require('./recorded/motiveApi');
const connector = require('../main');

const api = createMotiveApi();

runRecordedApiSuite({
  name: 'Motive',
  type: 'source-motive',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Motive refused the API key \(Invalid API key\)/,
  streams: ['users', 'vehicles', 'assets', 'groups'],
  first: { users: 120, vehicles: 1, assets: 1, groups: 1 },
  // No incremental reads: every stream is read whole again, with the new user.
  second: { users: 121, vehicles: 1, assets: 1, groups: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/users' && r.query.get('page_no') === '2'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE status = 'deactivated' AND role = 'driver'"), 1);
    const [v] = await warehouse('SELECT number, current_driver_id::INT AS d, eld_device_identifier AS e, ifta FROM raw.vehicles WHERE id = 801');
    assert.deepEqual({ ...v }, { number: 'T-801', d: 3003, e: 'KT-0009', ifta: true });
    const [a] = await warehouse('SELECT type, name FROM raw.assets WHERE id = 61');
    assert.deepEqual({ ...a }, { type: 'trailer', name: 'Trailer 61' });
  },
});
