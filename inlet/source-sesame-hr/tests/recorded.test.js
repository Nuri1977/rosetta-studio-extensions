'use strict';
// End to end against recorded Sesame HR answers (tests/recorded/sesameApi.js,
// sample data written by hand in the shape of Sesame's API documentation, not
// captured from a real company): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a closed work entry and a new one and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSesameApi, ORIGIN } = require('./recorded/sesameApi');
const connector = require('../main');

const api = createSesameApi();

runRecordedApiSuite({
  name: 'Sesame HR',
  type: 'source-sesame-hr',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} `, region: 'EU1', start_date: '2026-01-01' },
  badConfig: { token: 'wrong' },
  badMessage: /Sesame refused the token \(Unauthenticated\.?\)/,
  streams: ['employees', 'departments', 'offices', 'work_entries'],
  first: { employees: 130, departments: 3, offices: 1, work_entries: 50 },
  second: { employees: 130, departments: 3, offices: 1, work_entries: 51 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/core/v3/employees' && r.query.get('page') === '2'), 'pages with page');
    assert.ok(requests.some((r) => r.path === '/schedule/v1/work-entries' && r.query.get('from') === '2026-02-01' && r.query.get('to') === '2026-03-03'), 'reads 31-day windows');
    const [w] = await warehouse("SELECT worked_seconds AS s, strftime(clock_out, '%H:%M') AS o FROM raw.work_entries WHERE id = 'w0000000-0000-4000-8000-000000000049'");
    assert.deepEqual({ ...w }, { s: 32400n, o: '18:00' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.employees WHERE status = 'inactive'"), 13);
  },
});
