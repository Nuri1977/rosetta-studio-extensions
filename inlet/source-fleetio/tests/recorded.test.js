'use strict';
// End to end against recorded Fleetio answers (tests/recorded/fleetioApi.js,
// sample data written by hand in the shape of Fleetio's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// vehicle and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFleetioApi, ORIGIN } = require('./recorded/fleetioApi');
const connector = require('../main');

const api = createFleetioApi();

runRecordedApiSuite({
  name: 'Fleetio',
  type: 'source-fleetio',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, account_token: api.account },
  badConfig: { api_key: 'wrong', account_token: api.account },
  badMessage: /Fleetio refused the API key or account token \(Invalid API key or account token\)/,
  streams: ['vehicles', 'contacts', 'issues', 'fuel_entries', 'service_entries'],
  first: { vehicles: 130, contacts: 1, issues: 1, fuel_entries: 1, service_entries: 1 },
  // No incremental reads: every stream is read whole again, with the new vehicle.
  second: { vehicles: 131, contacts: 1, issues: 1, fuel_entries: 1, service_entries: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/vehicles' && r.query.get('start_cursor') === Buffer.from('100').toString('base64')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.vehicles WHERE vehicle_status_name = 'Out of Service' AND year = 2021"), 1);
    const [i] = await warehouse("SELECT state, priority, vehicle_id::INT AS v, json_extract_string(labels, '$[0]') AS l, due_date::VARCHAR AS d FROM raw.issues WHERE id = 701");
    assert.deepEqual({ ...i }, { state: 'open', priority: 'high', v: 1002, l: 'brakes', d: '2027-01-05' });
    const [f] = await warehouse('SELECT us_gallons AS g, total_amount AS t, partial FROM raw.fuel_entries WHERE id = 901');
    assert.deepEqual({ ...f }, { g: 20.5, t: 81.8, partial: false });
    const [s] = await warehouse('SELECT total_amount AS t FROM raw.service_entries WHERE id = 1101');
    assert.deepEqual({ ...s }, { t: 184.5 });
  },
});
