'use strict';
// End to end against recorded PropelAuth answers (tests/recorded/propelauthApi.js,
// sample data written by hand in the shape of PropelAuth's API reference, not
// captured from a real project): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPropelauthApi, ORIGIN } = require('./recorded/propelauthApi');
const connector = require('../main');

const api = createPropelauthApi();

runRecordedApiSuite({
  name: 'PropelAuth',
  type: 'source-propelauth',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { auth_url: ` ${ORIGIN}/ `, api_key: ` ${api.key} ` },
  badConfig: { auth_url: ORIGIN, api_key: 'wrong' },
  badMessage: /PropelAuth refused the API key \(Unauthorized: invalid API key\)/,
  streams: ['users', 'organizations', 'org_members'],
  first: { users: 120, organizations: 2, org_members: 2 },
  // No incremental reads: every stream is read whole again, with the new user.
  second: { users: 121, organizations: 2, org_members: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/backend/v1/user/query' && r.query.get('page_number') === '1'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE NOT enabled'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE mfa_enabled AND created_at IS NOT NULL'), 1);
    const [o] = await warehouse("SELECT max_users::INT AS m, domain_autojoin AS d, json_extract_string(metadata, '$.crm') AS c FROM raw.organizations WHERE org_id = 'org-1'");
    assert.deepEqual({ ...o }, { m: 50, d: true, c: 'a1' });
    const [m] = await warehouse("SELECT role, email FROM raw.org_members WHERE org_id = 'org-1' AND user_id LIKE '%000000000001'");
    assert.deepEqual({ ...m }, { role: 'Owner', email: 'user1@example.com' });
  },
});
