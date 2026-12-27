'use strict';
// End to end against recorded Kimai answers (tests/recorded/kimaiApi.js,
// sample data written by hand in the shape of Kimai's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// timesheet and a second sync that reads only the newest entries again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKimaiApi, ORIGIN } = require('./recorded/kimaiApi');
const connector = require('../main');

const api = createKimaiApi();

runRecordedApiSuite({
  name: 'Kimai',
  type: 'source-kimai',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: `${ORIGIN}/api/`, api_token: ` ${api.token} `, lookback_days: 0 },
  badConfig: { base_url: ORIGIN, api_token: 'wrong' },
  badMessage: /Kimai refused the API token \(Invalid credentials\.\)/,
  streams: ['timesheets', 'customers', 'projects', 'activities', 'users'],
  first: { timesheets: 200, customers: 2, projects: 1, activities: 1, users: 1 },
  second: { timesheets: 2, customers: 2, projects: 1, activities: 1, users: 1 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/timesheets' && r.query.get('page') === '2' && r.query.get('user') === 'all'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.timesheets WHERE project_id = 1 AND duration = 3600'), 201);
  },
});
