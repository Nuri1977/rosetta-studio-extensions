'use strict';
// End to end against recorded Easy!Appointments answers
// (tests/recorded/easyappointmentsApi.js, sample data written by hand in the
// shape of Easy!Appointments' REST API documentation, not captured from a real
// installation): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new appointment
// and customer and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEasyappointmentsApi, ORIGIN } = require('./recorded/easyappointmentsApi');
const connector = require('../main');

const api = createEasyappointmentsApi();

runRecordedApiSuite({
  name: 'Easy!Appointments',
  type: 'source-easyappointments',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/index.php/api/v1/`, api_token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_token: 'wrong' },
  badMessage: /Easy!Appointments refused the sign-in/,
  streams: ['appointments', 'unavailabilities', 'customers', 'services', 'service_categories', 'providers'],
  first: { appointments: 105, unavailabilities: 1, customers: 1, services: 1, service_categories: 1, providers: 1 },
  // Every stream is read whole each time.
  second: { appointments: 106, unavailabilities: 1, customers: 2, services: 1, service_categories: 1, providers: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/index.php/api/v1/appointments' && r.query.get('page') === '2'));
    const [a] = await warehouse('SELECT status, start, "end", service_id::INTEGER AS s FROM raw.appointments WHERE id = 2');
    assert.deepEqual(a, { status: 'Cancelled', start: '2026-12-04 10:00:00', end: '2026-12-04 10:30:00', s: 1 });
    const [s] = await warehouse('SELECT price, service_category_id::INTEGER AS c FROM raw.services');
    assert.deepEqual(s, { price: 45.5, c: 7 });
    const [p] = await warehouse("SELECT username, working_plan->>'$.monday.start' AS m FROM raw.providers");
    assert.deepEqual(p, { username: 'chris', m: '09:00' });
  },
});
