'use strict';
// End to end against recorded WorkOS answers (tests/recorded/workosApi.js,
// sample data written by hand in the shape of WorkOS's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// user and membership, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWorkosApi, ORIGIN } = require('./recorded/workosApi');
const connector = require('../main');

const api = createWorkosApi();

runRecordedApiSuite({
  name: 'WorkOS',
  type: 'source-workos',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /WorkOS refused the API key \(Unauthorized\)/,
  streams: ['organizations', 'users', 'organization_memberships', 'directories', 'connections'],
  first: { organizations: 2, users: 130, organization_memberships: 3, directories: 1, connections: 2 },
  // No changed-since filter, so every stream is read whole again.
  second: { organizations: 2, users: 131, organization_memberships: 4, directories: 1, connections: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/user_management/users' && r.query.get('after') === 'user_100'));
    const [m] = await warehouse("SELECT role, organization_name FROM raw.organization_memberships WHERE id = 'om_org_1_1'");
    assert.deepEqual(m, { role: 'admin', organization_name: 'Acme' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE email_verified = false'), 1);
  },
});
