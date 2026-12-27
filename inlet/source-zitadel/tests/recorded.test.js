'use strict';
// End to end against recorded ZITADEL answers (tests/recorded/zitadelApi.js,
// sample data written by hand in the shape of ZITADEL's API reference, not
// captured from a real instance): check, discover, a first sync of every
// stream into a DuckDB warehouse (three pages of users, with one 503 answer
// on the way), then a new user and a locked one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createZitadelApi, ORIGIN } = require('./recorded/zitadelApi');
const connector = require('../main');

const api = createZitadelApi();

runRecordedApiSuite({
  name: 'ZITADEL',
  type: 'source-zitadel',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /ZITADEL refused the token \(Errors\.Token\.Invalid/,
  streams: ['users', 'organizations', 'projects', 'applications'],
  first: { users: 230, organizations: 1, projects: 2, applications: 2 },
  // Every stream is read whole each time.
  second: { users: 231, organizations: 1, projects: 2, applications: 2 },
  after: async ({ warehouse, n }) => {
    const [u] = await warehouse("SELECT state, kind, email, email_verified AS v FROM raw.users WHERE username = 'user1'");
    assert.deepEqual(u, { state: 'USER_STATE_LOCKED', kind: 'human', email: 'user1@example.com', v: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE kind = 'machine'"), 9);
    const [a] = await warehouse("SELECT kind, client_id FROM raw.applications WHERE id = 'a-1'");
    assert.deepEqual(a, { kind: 'oidc', client_id: '3100@portal' });
  },
});
