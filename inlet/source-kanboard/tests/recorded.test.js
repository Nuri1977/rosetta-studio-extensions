'use strict';
// End to end against recorded Kanboard answers (tests/recorded/kanboardApi.js,
// sample data written by hand in the shape of the Kanboard API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a new
// open task and a newly closed one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKanboardApi, ORIGIN } = require('./recorded/kanboardApi');
const connector = require('../main');

const api = createKanboardApi();

runRecordedApiSuite({
  name: 'Kanboard',
  type: 'source-kanboard',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/jsonrpc.php`, token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Kanboard refused the user name or API token/,
  streams: ['projects', 'tasks', 'closed_tasks', 'columns', 'categories', 'users'],
  first: { projects: 2, tasks: 31, closed_tasks: 1, columns: 4, categories: 1, users: 1 },
  second: { projects: 2, tasks: 32, closed_tasks: 2, columns: 4, categories: 1, users: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.method === 'POST' && r.body.method === 'getAllTasks' && Number(r.body.params.project_id) === 2));
    const [t] = await warehouse("SELECT title, is_active, time_spent, strftime(date_due, '%Y-%m-%d %H:%M') AS due, date_started FROM raw.tasks WHERE id = 1");
    assert.deepEqual(t, { title: 'Task 1', is_active: true, time_spent: 0.5, due: '2026-10-02 08:00', date_started: null });
    const [c] = await warehouse("SELECT is_active, strftime(date_completed, '%Y-%m-%d %H:%M') AS done FROM raw.closed_tasks WHERE id = 50");
    assert.deepEqual(c, { is_active: false, done: '2026-10-01 10:00' });
    const [k] = await warehouse('SELECT task_limit::INTEGER AS l FROM raw.columns WHERE id = 12');
    assert.deepEqual(k, { l: 5 });
  },
});
