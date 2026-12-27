'use strict';
// End to end against recorded LibreNMS answers (tests/recorded/librenmsApi.js,
// sample data written by hand in the shape of the LibreNMS API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new device and event, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLibrenmsApi, ORIGIN } = require('./recorded/librenmsApi');
const connector = require('../main');

const api = createLibrenmsApi();

runRecordedApiSuite({
  name: 'LibreNMS',
  type: 'source-librenms',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /LibreNMS refused the API token \(Unauthenticated\.\)/,
  streams: ['devices', 'ports', 'alerts', 'alert_rules', 'device_groups', 'locations', 'event_log'],
  first: { devices: 2, ports: 1, alerts: 1, alert_rules: 1, device_groups: 1, locations: 1, event_log: 101 },
  // The event log is asked for from the saved day and older rows dropped (the
  // row at the saved time comes again); the rest is read whole.
  second: { devices: 3, ports: 1, alerts: 1, alert_rules: 1, device_groups: 1, locations: 1, event_log: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v0/logs/eventlog' && r.query.get('start') === '100'));
    assert.ok(requests.some((r) => r.path === '/api/v0/logs/eventlog' && r.query.get('from') === '2026-10-01 09:41:00'));
    const [d] = await warehouse('SELECT sys_name, os, status, uptime::INTEGER AS up FROM raw.devices WHERE device_id = 1');
    assert.deepEqual(d, { sys_name: 'sw1', os: 'iosxe', status: true, up: 86400 });
    const [p] = await warehouse('SELECT if_name, if_in_octets_rate::INTEGER AS r FROM raw.ports');
    assert.deepEqual(p, { if_name: 'Gi1/0/1', r: 1250 });
    const [e] = await warehouse('SELECT COUNT(*)::INTEGER AS n FROM raw.event_log');
    assert.deepEqual(e, { n: 102 });
  },
});
