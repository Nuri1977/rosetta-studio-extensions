'use strict';
// End to end against recorded PeopleForce answers (tests/recorded/peopleforceApi.js,
// sample data written by hand in the shape of PeopleForce's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited employee and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPeopleForceApi, ORIGIN } = require('./recorded/peopleforceApi');
const connector = require('../main');

const api = createPeopleForceApi();

runRecordedApiSuite({
  name: 'PeopleForce',
  type: 'source-peopleforce',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /PeopleForce refused the API key \(Unauthorized\)/,
  streams: ['employees', 'departments', 'positions', 'locations', 'leave_requests'],
  first: { employees: 120, departments: 3, positions: 4, locations: 1, leave_requests: 8 },
  second: { employees: 121, departments: 3, positions: 4, locations: 1, leave_requests: 8 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/public/v2/employees' && r.query.get('page') === '3'), 'pages by page number');
    assert.ok(!requests.some((r) => r.path === '/api/public/v2/departments' && r.query.get('page') === '2'), 'stops after the last page');
    const [e] = await warehouse('SELECT last_name AS l, department AS d, position_id::INT AS p, reporting_to_id::INT AS r FROM raw.employees WHERE id = 107');
    assert.deepEqual({ ...e }, { l: '7, renamed', d: 'Team 1', p: 13, r: 100 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.employees WHERE NOT active'), 12);
    assert.equal(await n("SELECT count(*) AS n FROM raw.leave_requests WHERE leave_type = 'Vacation' AND amount > 4"), 5);
  },
});
