'use strict';
// End to end against recorded Phorest answers (tests/recorded/phorestApi.js,
// sample data written by hand in the shape of Phorest's API documentation, not
// captured from a real business): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and a changed client, a new appointment and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPhorestApi, ORIGIN } = require('./recorded/phorestApi');
const connector = require('../main');

const api = createPhorestApi();

runRecordedApiSuite({
  name: 'Phorest',
  type: 'source-phorest',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { region: 'eu', business_id: ' biz1 ', branch_id: ' br1 ', username: ` ${api.user} `, password: api.pass },
  badConfig: { region: 'eu', business_id: 'biz1', branch_id: 'br1', username: 'global/rosetta', password: 'wrong' },
  badMessage: /Phorest refused the API username or password \(Bad credentials\)/,
  streams: ['branches', 'clients', 'staff', 'services', 'appointments'],
  first: { branches: 2, clients: 250, staff: 3, services: 2, appointments: 180 },
  // Clients from the saved updated_at: the last one again, the new one and the changed one.
  second: { branches: 2, clients: 3, staff: 3, services: 2, appointments: 181 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/client') && r.query.get('page') === '2'), 'reads every page');
    const [c] = await warehouse("SELECT first_name AS f, gender AS g, sms_marketing_consent AS s FROM raw.clients WHERE client_id = 'c3'");
    assert.deepEqual({ ...c }, { f: 'Client3', g: 'FEMALE', s: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.clients WHERE client_id = 'c10' AND email = 'new10@example.com'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.appointments WHERE service_name = 'Colour' AND price = 80"), 90);
  },
});
