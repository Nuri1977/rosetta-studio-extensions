'use strict';
// End to end against recorded Coder answers (tests/recorded/coderApi.js,
// sample data written by hand in the shape of Coder's API reference, not
// captured from a real deployment): check, discover, a first sync of every
// stream into a DuckDB warehouse (three pages of workspaces, with one 503
// answer on the way), then a new workspace, a stopped one and a new audit
// entry, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoderApi, ORIGIN } = require('./recorded/coderApi');
const connector = require('../main');

const api = createCoderApi();

runRecordedApiSuite({
  name: 'Coder',
  type: 'source-coder',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v2/`, token: ` ${api.key} `, include_audit: true },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Coder refused the token \(API key is invalid\.\)/,
  streams: ['users', 'workspaces', 'templates', 'organizations', 'audit_logs'],
  first: { users: 3, workspaces: 230, templates: 2, organizations: 1, audit_logs: 5 },
  // Audit entries from the day of the last one saved; the rest is read whole.
  second: { users: 3, workspaces: 231, templates: 2, organizations: 1, audit_logs: 2 },
  after: async ({ warehouse, n }) => {
    const [w] = await warehouse("SELECT build_status, owner_name, health->>'healthy' AS healthy FROM raw.workspaces WHERE name = 'dev-1'");
    assert.deepEqual(w, { build_status: 'stopped', owner_name: 'ana', healthy: 'true' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.audit_logs'), 6);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE status = 'suspended'"), 1);
  },
});
