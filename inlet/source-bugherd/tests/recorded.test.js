'use strict';
// End to end against recorded BugHerd answers (tests/recorded/bugherdApi.js,
// sample data written by hand in the shape of BugHerd's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a changed and a new task and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBugherdApi, ORIGIN } = require('./recorded/bugherdApi');
const connector = require('../main');

const api = createBugherdApi();

runRecordedApiSuite({
  name: 'BugHerd',
  type: 'source-bugherd',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.token} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /BugHerd refused the API key \(Invalid API key\)/,
  streams: ['projects', 'tasks', 'columns', 'users'],
  first: { projects: 2, tasks: 141, columns: 2, users: 2 },
  second: { projects: 2, tasks: 3, columns: 2, users: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api_v2/projects/11/tasks.json' && r.query.get('page') === '2' && !r.query.has('updated_since')));
    assert.ok(requests.some((r) => r.path === '/api_v2/projects/11/tasks.json' && r.query.has('updated_since')));
    const [t] = await warehouse('SELECT status, project_id AS p FROM raw.tasks WHERE id = 11005');
    assert.deepEqual({ ...t, p: Number(t.p) }, { status: 'closed', p: 11 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.tasks'), 142);
  },
});
