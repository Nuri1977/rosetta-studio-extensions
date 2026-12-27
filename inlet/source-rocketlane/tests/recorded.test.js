'use strict';
// End to end against recorded Rocketlane answers
// (tests/recorded/rocketlaneApi.js, sample data written by hand in the shape
// of Rocketlane's API documentation, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new time entry and a finished task,
// and a second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRocketlaneApi, ORIGIN } = require('./recorded/rocketlaneApi');
const connector = require('../main');

const api = createRocketlaneApi();

runRecordedApiSuite({
  name: 'Rocketlane',
  type: 'source-rocketlane',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Rocketlane refused the API key \(Invalid API key\)/,
  streams: ['projects', 'tasks', 'users', 'time_entries'],
  first: { projects: 12, tasks: 230, users: 4, time_entries: 40 },
  second: { projects: 12, tasks: 230, users: 4, time_entries: 41 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/1.0/tasks' && r.query.get('pageToken') === 'tok-200'), 'pages with pageToken');
    const [t] = await warehouse('SELECT status, phase_name AS p, project_id AS j FROM raw.tasks WHERE task_id = 9001');
    assert.deepEqual({ ...t }, { status: 'Done', p: 'Setup', j: 102n });
    const [p] = await warehouse('SELECT customer_name AS c, owner_email AS o, CAST(due_date AS VARCHAR) AS d FROM raw.projects WHERE project_id = 101');
    assert.deepEqual({ ...p }, { c: 'Client 1', o: 'pm@co.example', d: '2026-07-31' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.time_entries WHERE billable'), 20);
  },
});
