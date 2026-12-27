'use strict';
// End to end against recorded Kandji answers (tests/recorded/kandjiApi.js,
// sample data written by hand in the shape of Kandji's API documentation, not
// captured from a real tenant): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// renamed device and a new audit event, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKandjiApi, ORIGIN } = require('./recorded/kandjiApi');
const connector = require('../main');

const api = createKandjiApi();

runRecordedApiSuite({
  name: 'Kandji',
  type: 'source-kandji',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { subdomain: ' https://Acme.kandji.io ', region: 'eu', api_token: ` ${api.token} ` },
  badConfig: { subdomain: 'acme', region: 'eu', api_token: 'wrong' },
  badMessage: /Kandji refused the API token \(Invalid token\.\)/,
  streams: ['devices', 'blueprints', 'users', 'audit_events'],
  first: { devices: 450, blueprints: 1, users: 2, audit_events: 700 },
  // Lists are read whole again; the audit log from the saved cursor (the last event again, as the filter is gte).
  second: { devices: 450, blueprints: 1, users: 2, audit_events: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/devices' && r.query.get('offset') === '300'));
    assert.ok(requests.some((r) => r.path === '/api/v1/audit/events' && r.query.get('cursor') === '500'));
    const [d] = await warehouse("SELECT device_name, user_email, blueprint_name FROM raw.devices WHERE serial_number = 'C02X0'");
    assert.deepEqual(d, { device_name: 'Renamed', user_email: null, blueprint_name: 'Staff' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.audit_events'), 701);
  },
});
