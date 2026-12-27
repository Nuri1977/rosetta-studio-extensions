'use strict';
// End to end against recorded KanbanFlow answers (tests/recorded/kanbanflowApi.js,
// sample data written by hand in the shape of KanbanFlow's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited task and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKanbanFlowApi, ORIGIN } = require('./recorded/kanbanflowApi');
const connector = require('../main');

const api = createKanbanFlowApi();

runRecordedApiSuite({
  name: 'KanbanFlow',
  type: 'source-kanbanflow',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /KanbanFlow refused the API token \(Invalid API token\)/,
  streams: ['columns', 'swimlanes', 'users', 'tasks'],
  first: { columns: 3, swimlanes: 1, users: 2, tasks: 282 },
  second: { columns: 3, swimlanes: 1, users: 2, tasks: 283 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/tasks' && r.query.get('columnId') === 'c1' && r.query.get('startTaskId') === 'tc1200'), 'pages with startTaskId');
    const [t] = await warehouse("SELECT name AS n, column_name AS c, total_seconds_spent::INT AS s FROM raw.tasks WHERE id = 'tc15'");
    assert.deepEqual({ ...t }, { n: 'Task 5, renamed', c: 'To-do', s: 300 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.tasks WHERE column_id = 'c2'"), 13);
    assert.equal(await n("SELECT count(*) AS n FROM raw.tasks WHERE json_extract_string(dates, '$[0].dateType') = 'dueDate'"), 3);
    assert.equal(await n("SELECT count(*) AS n FROM raw.columns WHERE board_id = 'b1'"), 3);
  },
});
