'use strict';
// End to end against recorded JumpCloud answers (tests/recorded/jumpcloudApi.js,
// sample data written by hand in the shape of JumpCloud's API reference, not
// captured from a real organization): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a suspended and a new user, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJumpcloudApi, ORIGIN } = require('./recorded/jumpcloudApi');
const connector = require('../main');

const api = createJumpcloudApi();

runRecordedApiSuite({
  name: 'JumpCloud',
  type: 'source-jumpcloud',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, base_url: `${ORIGIN}/api/` },
  badConfig: { api_key: 'wrong', base_url: ORIGIN },
  badMessage: /JumpCloud refused the API key \(Unauthorized\)/,
  streams: ['users', 'devices', 'user_groups', 'device_groups', 'applications'],
  first: { users: 120, devices: 3, user_groups: 2, device_groups: 1, applications: 2 },
  // No changed-since filter, so every stream is read whole again.
  second: { users: 121, devices: 3, user_groups: 2, device_groups: 1, applications: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/systemusers' && r.query.get('skip') === '100' && r.query.get('limit') === '100'));
    assert.ok(requests.every((r) => r.headers['x-org-id'] === undefined));
    const [u] = await warehouse("SELECT state, mfa_configured AS m, attributes->>'$[0].value' AS t FROM raw.users WHERE id = 'u2'");
    assert.deepEqual(u, { state: 'ACTIVATED', m: true, t: 'blue' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE suspended'), 13);
    assert.equal(await n('SELECT count(*) AS n FROM raw.devices WHERE fde_active AND active'), 2);
  },
});
