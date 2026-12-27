'use strict';
// End to end against recorded Phorge answers (tests/recorded/phorgeApi.js,
// sample data written by hand in the shape of Conduit's documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (two pages of tasks, with one busy answer on the
// way), then a changed and a new task and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPhorgeApi, ORIGIN } = require('./recorded/phorgeApi');
const connector = require('../main');

const api = createPhorgeApi();

runRecordedApiSuite({
  name: 'Phorge',
  type: 'source-phorge',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, token: ` ${api.token} `, start_date: '2026-12-01' },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Phorge refused the Conduit API token/,
  streams: ['tasks', 'revisions', 'projects', 'users', 'repositories'],
  // The task changed before the start date is left out.
  first: { tasks: 2, revisions: 1, projects: 1, users: 3, repositories: 1 },
  // Tasks and revisions changed since a day before the last read one.
  second: { tasks: 3, revisions: 1, projects: 1, users: 3, repositories: 1 },
  after: async ({ warehouse }) => {
    const [t] = await warehouse("SELECT status, priority_name, points, project_phids->>'$[0]' AS project FROM raw.tasks WHERE id = 1");
    assert.deepEqual(t, { status: 'resolved', priority_name: 'Normal', points: 3, project: 'PHID-PROJ-0001' });
    const [u] = await warehouse("SELECT username FROM raw.users WHERE roles::VARCHAR LIKE '%admin%'");
    assert.deepEqual(u, { username: 'user1' });
  },
});
