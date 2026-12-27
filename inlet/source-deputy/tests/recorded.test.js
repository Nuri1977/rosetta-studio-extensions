'use strict';
// End to end against recorded Deputy answers (tests/recorded/deputyApi.js,
// sample data written by hand in the shape of Deputy's API documentation, not
// captured from a real install): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new timesheet and a renamed employee and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDeputyApi, ORIGIN } = require('./recorded/deputyApi');
const connector = require('../main');

const api = createDeputyApi();

runRecordedApiSuite({
  name: 'Deputy',
  type: 'source-deputy',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { install: 'https://Acme.AU.deputy.com/#roster', token: ` ${api.token} `, start_date: '2026-01-01' },
  badConfig: { install: 'acme.au.deputy.com', token: 'wrong' },
  badMessage: /Deputy refused the token \(Invalid token\)/,
  streams: ['employees', 'timesheets', 'rosters', 'leave', 'operational_units', 'companies'],
  first: { employees: 3, timesheets: 520, rosters: 12, leave: 1, operational_units: 1, companies: 1 },
  second: { employees: 3, timesheets: 2, rosters: 1, leave: 1, operational_units: 1, companies: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/resource/Timesheet/QUERY' && Number(r.body.start) === 500), 'follows start');
    const [t] = await warehouse("SELECT employee AS e, strftime(start_time, '%Y-%m-%d %H:%M') AS s, time_approved AS a FROM raw.timesheets WHERE id = 4");
    assert.deepEqual({ ...t }, { e: 2n, s: '2026-01-01 04:00', a: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.rosters WHERE open'), 3);
    assert.equal(await n("SELECT count(*) AS n FROM raw.employees WHERE display_name = 'Kim Renamed'"), 1);
  },
});
