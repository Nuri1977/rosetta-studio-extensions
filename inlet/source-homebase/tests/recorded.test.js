'use strict';
// End to end against recorded Homebase answers (tests/recorded/homebaseApi.js,
// sample data written by hand in the shape of Homebase's public API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new shift and a renamed employee and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHomebaseApi, ORIGIN } = require('./recorded/homebaseApi');
const connector = require('../main');

const api = createHomebaseApi();

runRecordedApiSuite({
  name: 'Homebase',
  type: 'source-homebase',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} `, start_date: '2026-01-01' },
  badConfig: { token: 'wrong' },
  badMessage: /Homebase refused the API key \(Invalid API key\)/,
  streams: ['locations', 'employees', 'shifts', 'timecards'],
  first: { locations: 2, employees: 155, shifts: 60, timecards: 4 },
  second: { locations: 2, employees: 155, shifts: 61, timecards: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/public/locations/loc-aaaa-1/employees' && r.query.get('page') === '2'), 'pages with page');
    const [e] = await warehouse("SELECT last_name AS l, wage_rate AS w, level FROM raw.employees WHERE location_uuid = 'loc-aaaa-1' AND id = 2");
    assert.deepEqual({ ...e }, { l: 'Renamed', w: 15.5, level: 'Employee' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.shifts WHERE location_uuid = 'loc-bbbb-2'"), 31);
    assert.equal(await n('SELECT count(*) AS n FROM raw.timecards WHERE approved'), 2);
  },
});
