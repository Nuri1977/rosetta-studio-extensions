'use strict';
// End to end against recorded Tick answers (tests/recorded/tickApi.js, sample
// data written by hand in the shape of Tick's API documentation, not captured
// from a real subscription): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// changed and a new time entry, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTickApi, ORIGIN } = require('./recorded/tickApi');
const connector = require('../main');

const api = createTickApi();

runRecordedApiSuite({
  name: 'Tick',
  type: 'source-tick',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { subscription_id: ' https://www.tickspot.com/12345/ ', api_token: ` ${api.token} `, email: 'data@example.com' },
  badConfig: { subscription_id: '12345', api_token: 'wrong', email: 'data@example.com' },
  badMessage: /Tick refused the API token/,
  streams: ['clients', 'projects', 'tasks', 'users', 'entries'],
  first: { clients: 2, projects: 103, tasks: 3, users: 1, entries: 150 },
  // Entries only from the saved cursor (the last one again); the rest whole.
  second: { clients: 2, projects: 103, tasks: 3, users: 1, entries: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/12345/api/v2/projects.json' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/12345/api/v2/entries.json' && r.query.get('updated_at').startsWith('2000-01-01')));
    const [e] = await warehouse('SELECT hours, CAST(task_id AS INTEGER) AS task_id FROM raw.entries WHERE id = 11');
    assert.deepEqual(e, { hours: 3.5, task_id: 24 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.projects WHERE state = 'closed' AND date_closed IS NOT NULL"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.entries'), 151);
  },
});
