'use strict';
// End to end against recorded Taskade answers (tests/recorded/taskadeApi.js,
// sample data written by hand in the shape of Taskade's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited task and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTaskadeApi, ORIGIN } = require('./recorded/taskadeApi');
const connector = require('../main');

const api = createTaskadeApi();

runRecordedApiSuite({
  name: 'Taskade',
  type: 'source-taskade',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} ` },
  badConfig: { access_token: 'wrong' },
  badMessage: /Taskade refused the access token \(Unauthorized\)/,
  streams: ['workspaces', 'folders', 'projects', 'tasks'],
  first: { workspaces: 2, folders: 3, projects: 3, tasks: 338 },
  second: { workspaces: 2, folders: 3, projects: 3, tasks: 339 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/projects/p2/tasks' && r.query.get('after') === 'p2t199'), 'pages after the last task');
    assert.ok(requests.some((r) => r.path === '/api/v1/projects/p3/tasks' && r.query.get('after') === 'p3t99'), 'asks once more after a full page');
    const [t] = await warehouse("SELECT text AS x, parent_id AS p, project_id AS j FROM raw.tasks WHERE id = 'p2t4'");
    assert.deepEqual({ ...t }, { x: 'Task 4, renamed', p: 'p2t0', j: 'p2' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.projects WHERE workspace_id = 'w2'"), 2);
    assert.equal(await n('SELECT count(*) AS n FROM raw.tasks WHERE completed'), 114);
  },
});
