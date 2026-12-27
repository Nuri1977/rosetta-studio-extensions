'use strict';
// End to end against recorded Clerk answers (tests/recorded/clerkApi.js,
// sample data written by hand in the shape of Clerk's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// user and membership, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createClerkApi, ORIGIN } = require('./recorded/clerkApi');
const connector = require('../main');

const api = createClerkApi();

runRecordedApiSuite({
  name: 'Clerk',
  type: 'source-clerk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { secret_key: ` ${api.key} ` },
  badConfig: { secret_key: 'wrong' },
  badMessage: /Clerk refused the secret key \(The provided Clerk Secret Key is invalid\.\)/,
  streams: ['users', 'organizations', 'organization_memberships', 'invitations', 'allowlist_identifiers'],
  first: { users: 120, organizations: 2, organization_memberships: 4, invitations: 2, allowlist_identifiers: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { users: 121, organizations: 2, organization_memberships: 5, invitations: 2, allowlist_identifiers: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/users' && r.query.get('offset') === '100'));
    const [u] = await warehouse("SELECT banned, public_metadata->>'$.plan' AS plan, strftime(created_at, '%Y-%m-%d') AS d FROM raw.users WHERE id = 'user_007'");
    assert.deepEqual(u, { banned: true, plan: 'free', d: '2026-10-08' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.organization_memberships WHERE organization_id = 'org_1'"), 3);
  },
});
