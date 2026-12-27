'use strict';
// End to end against recorded Windmill answers (tests/recorded/windmillApi.js,
// sample data written by hand in the shape of Windmill's OpenAPI
// documentation, not captured from a real server): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one busy answer on the
// way), then a new job and flow and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWindmillApi, ORIGIN } = require('./recorded/windmillApi');
const connector = require('../main');

const api = createWindmillApi();

runRecordedApiSuite({
  name: 'Windmill',
  type: 'source-windmill',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, token: ` ${api.token} `, workspace: ` ${api.workspace} ` },
  badConfig: { url: ORIGIN, token: 'wrong', workspace: api.workspace },
  badMessage: /Windmill refused the token/,
  streams: ['scripts', 'flows', 'apps', 'schedules', 'completed_jobs', 'resources', 'variables', 'users'],
  first: { scripts: 3, flows: 1, apps: 1, schedules: 1, completed_jobs: 3, resources: 1, variables: 1, users: 2 },
  // Jobs from the newest one seen (22 Dec, read again) on.
  second: { scripts: 3, flows: 2, apps: 1, schedules: 1, completed_jobs: 2, resources: 1, variables: 1, users: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT success, duration_ms FROM raw.completed_jobs ORDER BY created_at');
    assert.deepEqual(rows.map((r) => r.success), [true, false, true, true]);
    const [v] = await warehouse('SELECT is_secret FROM raw.variables');
    assert.equal(v.is_secret, true);
  },
});
