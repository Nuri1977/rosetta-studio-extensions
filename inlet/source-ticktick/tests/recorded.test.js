'use strict';
// End to end against recorded TickTick answers (tests/recorded/ticktickApi.js,
// sample data written by hand in the shape of the TickTick Open API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new task, a completed one and a renamed one, and a second
// sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTicktickApi, ORIGIN } = require('./recorded/ticktickApi');
const connector = require('../main');

const api = createTicktickApi();

runRecordedApiSuite({
  name: 'TickTick',
  type: 'source-ticktick',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} ` },
  badConfig: { token: 'wrong' },
  badMessage: /TickTick refused the access token \(invalid_token\)/,
  streams: ['projects', 'sections', 'tasks', 'inbox_tasks'],
  first: { projects: 3, sections: 3, tasks: 8, inbox_tasks: 4 },
  second: { projects: 3, sections: 3, tasks: 8, inbox_tasks: 4 },
  after: async ({ n, warehouse }) => {
    const [t] = await warehouse("SELECT title, priority, strftime(due_date AT TIME ZONE 'UTC', '%Y-%m-%d %H:%M') AS d, column_id AS c FROM raw.tasks WHERE id = 't2'");
    assert.deepEqual({ ...t }, { title: 'Renamed', priority: 3n, d: '2026-01-03 02:00', c: 'c-1' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.tasks WHERE id = 't13'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.sections WHERE project_id = 'p-work'"), 2);
  },
});
