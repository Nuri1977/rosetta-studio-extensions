'use strict';
// End to end against recorded Buddy.Works answers (tests/recorded/buddyApi.js,
// sample data written by hand in the shape of the Buddy REST API, not captured
// from a real workspace): check, discover, a first sync of every stream into a
// DuckDB warehouse (two pages of one pipeline's executions, with one 503
// answer on the way), then a failed and a running execution, and a second
// sync that keeps executions from one day before the last start saved.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBuddyApi, ORIGIN } = require('./recorded/buddyApi');
const connector = require('../main');

const api = createBuddyApi();

runRecordedApiSuite({
  name: 'Buddy.Works',
  type: 'source-buddy',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, workspace: ' https://app.buddy.works/acme/ ', base_url: `${ORIGIN}/`, start_date: '2026-11-01', lookback_days: 1 },
  badConfig: { api_token: 'wrong', workspace: 'acme', base_url: ORIGIN },
  badMessage: /Buddy refused the token \(Bad credentials\)/,
  streams: ['projects', 'pipelines', 'executions', 'members', 'groups'],
  first: { projects: 2, pipelines: 3, executions: 171, members: 2, groups: 1 },
  // Executions from one day before the last start saved: 25 again, and two new.
  second: { projects: 2, pipelines: 3, executions: 27, members: 2, groups: 1 },
  after: async ({ warehouse, n }) => {
    const [e] = await warehouse('SELECT status, branch, revision, project_name, pipeline_id::INTEGER AS pid FROM raw.executions WHERE id = 110151');
    assert.deepEqual(e, { status: 'FAILED', branch: 'main', revision: 'rev151', project_name: 'web-app', pid: 11 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.executions WHERE finish_date IS NULL'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.executions'), 173);
    assert.equal(await n("SELECT count(*) AS n FROM raw.pipelines WHERE project_name = 'web-app'"), 2);
  },
});
