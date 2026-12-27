'use strict';
// End to end against recorded Planday answers (tests/recorded/plandayApi.js,
// sample data written by hand in the shape of Planday's Open API
// documentation, not captured from a real portal): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new shift and a reassigned one and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPlandayApi, ORIGIN, ID_ORIGIN } = require('./recorded/plandayApi');
const connector = require('../main');

const api = createPlandayApi();

runRecordedApiSuite({
  name: 'Planday',
  type: 'source-planday',
  connector,
  api: { origins: { [ORIGIN]: api.handler, [ID_ORIGIN]: api.token }, advance: api.advance },
  config: { client_id: ` ${api.clientId} `, refresh_token: api.refresh, start_date: '2026-01-01' },
  badConfig: { client_id: api.clientId, refresh_token: 'wrong' },
  badMessage: /invalid_grant/,
  streams: ['employees', 'departments', 'employee_groups', 'positions', 'shifts', 'punch_clock'],
  first: { employees: 120, departments: 2, employee_groups: 3, positions: 4, shifts: 40, punch_clock: 10 },
  second: { employees: 120, departments: 2, employee_groups: 3, positions: 4, shifts: 41, punch_clock: 10 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/scheduling/v1.0/shifts' && r.query.get('from') === '2026-01-01' && r.query.get('to') === '2026-01-31'), 'reads 31-day windows');
    assert.ok(requests.some((r) => r.path === '/hr/v1.0/employees' && r.query.get('offset') === '100'), 'pages with offset');
    const [s] = await warehouse("SELECT employee_id AS e, strftime(start_date_time, '%Y-%m-%d %H:%M') AS s FROM raw.shifts WHERE id = 1003");
    assert.deepEqual({ ...s }, { e: 9n, s: '2026-01-04 08:00' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.shifts WHERE employee_id IS NULL'), 10);
    assert.equal(await n('SELECT count(*) AS n FROM raw.punch_clock WHERE is_approved'), 5);
  },
});
