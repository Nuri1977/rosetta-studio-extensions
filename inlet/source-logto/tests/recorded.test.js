'use strict';
// End to end against recorded Logto answers (tests/recorded/logtoApi.js, sample
// data written by hand in the shape of Logto's Management API documentation,
// not captured from a real tenant): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLogtoApi, ORIGIN } = require('./recorded/logtoApi');
const connector = require('../main');

const api = createLogtoApi();

runRecordedApiSuite({
  name: 'Logto',
  type: 'source-logto',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { endpoint: ` ${ORIGIN}/console `, app_id: ` ${api.appId} `, app_secret: api.appSecret },
  badConfig: { endpoint: ORIGIN, app_id: api.appId, app_secret: 'wrong' },
  badMessage: /Logto refused the app \(client authentication failed\)/,
  streams: ['users', 'roles', 'applications', 'organizations'],
  first: { users: 150, roles: 2, applications: 2, organizations: 1 },
  // No incremental reads: every stream is read whole again, with the new user.
  second: { users: 151, roles: 2, applications: 2, organizations: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/users' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE is_suspended'), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE json_extract_string(custom_data, '$.tier') = 'paid'"), 75);
    const [r] = await warehouse("SELECT type, applications_count::INT AS a FROM raw.roles WHERE id = 'role2'");
    assert.deepEqual({ ...r }, { type: 'MachineToMachine', a: 1 });
    const [a] = await warehouse("SELECT type, json_extract_string(redirect_uris, '$[0]') AS u FROM raw.applications WHERE id = 'app1'");
    assert.deepEqual({ ...a }, { type: 'SPA', u: 'https://app.example.com/callback' });
  },
});
