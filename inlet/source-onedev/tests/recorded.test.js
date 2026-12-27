'use strict';
// End to end against recorded OneDev answers (tests/recorded/onedevApi.js,
// sample data written by hand in the shape of OneDev's REST API help, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse with an issue query (two pages of open issues, with
// one 503 answer on the way), then a new issue, a closed one and a merged pull
// request, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOneDevApi, ORIGIN } = require('./recorded/onedevApi');
const connector = require('../main');

const api = createOneDevApi();

runRecordedApiSuite({
  name: 'OneDev',
  type: 'source-onedev',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/~api/`, username: ` ${api.user} `, access_token: ` ${api.token} `, issue_query: ' "State" is "Open" ', include_users: true },
  badConfig: { url: ORIGIN, username: api.user, access_token: 'wrong' },
  badMessage: /OneDev refused the user name or access token \(Invalid credentials\)/,
  streams: ['projects', 'issues', 'pull_requests', 'builds', 'users'],
  first: { projects: 2, issues: 173, pull_requests: 1, builds: 12, users: 2 },
  // Issue 1 closed and issue 233 opened, so the open count stays the same.
  second: { projects: 2, issues: 173, pull_requests: 1, builds: 12, users: 2 },
  after: async ({ warehouse, n }) => {
    const [p] = await warehouse('SELECT status, close_status, closed_date FROM raw.pull_requests WHERE id = 1');
    assert.equal(p.status, 'MERGED');
    assert.equal(p.close_status, 'MERGED');
    assert.equal(new Date(p.closed_date).toISOString(), '2026-12-01T00:00:09.000Z');
    assert.equal(await n('SELECT count(*) AS n FROM raw.issues WHERE number = 1'), 0);
    assert.equal(await n('SELECT count(*) AS n FROM raw.issues WHERE number = 233'), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.builds WHERE job_name = 'ci'"), 6);
    assert.ok(api.seen.every((q) => q === '"State" is "Open"'));
  },
});
