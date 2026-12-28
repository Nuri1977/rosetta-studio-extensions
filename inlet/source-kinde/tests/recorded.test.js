'use strict';
// End to end against recorded Kinde answers (tests/recorded/kindeApi.js, sample
// data written by hand in the shape of Kinde's Management API reference, not
// captured from a real business): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKindeApi, ORIGIN } = require('./recorded/kindeApi');
const connector = require('../main');

const api = createKindeApi();

runRecordedApiSuite({
  name: 'Kinde',
  type: 'source-kinde',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { domain: ' https://Acme.kinde.com/admin ', client_id: ` ${api.clientId} `, client_secret: api.clientSecret },
  badConfig: { domain: 'acme.kinde.com', client_id: api.clientId, client_secret: 'wrong' },
  badMessage: /Kinde refused the application \(Client authentication failed\.\)/,
  streams: ['users', 'organizations', 'roles', 'applications'],
  first: { users: 210, organizations: 2, roles: 2, applications: 2 },
  // No incremental reads: every stream is read whole again, with the new user.
  second: { users: 211, organizations: 2, roles: 2, applications: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/users' && r.query.get('next_token')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE is_suspended'), 1);
    const [u] = await warehouse("SELECT provided_id AS p, failed_sign_ins::INT AS f, json_extract_string(organizations, '$[0]') AS o FROM raw.users WHERE id = 'kp_00000001'");
    assert.deepEqual({ ...u }, { p: 'legacy-1', f: 2, o: 'org_acme' });
    const [o] = await warehouse("SELECT external_id AS e, is_auto_membership_enabled AS a FROM raw.organizations WHERE code = 'org_beta'");
    assert.deepEqual({ ...o }, { e: 'crm-22', a: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.applications WHERE type = 'm2m'"), 1);
  },
});
