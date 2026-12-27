'use strict';
// End to end against recorded LibreNMS answers (tests/recorded/librenmsApi.js,
// sample data written by hand in the shape of LibreNMS's API documentation,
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
  config: { url: `${ORIGIN}/api/v0/`, api_token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_token: 'wrong' },
  badMessage: /LibreNMS refused the API token/,
  streams: ['devices', 'ports', 'alerts', 'alert_rules', 'eventlog', 'device_groups', 'locations'],
  first: { devices: 2, ports: 1, alerts: 1, alert_rules: 1, eventlog: 501, device_groups: 1, locations: 1 },
  // The event log keeps only rows at or after the saved time; the rest is read whole.
  second: { devices: 3, ports: 1, alerts: 1, alert_rules: 1, eventlog: 2, device_groups: 1, locations: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v0/logs/eventlog' && r.query.get('start') === '500'));
    const [d] = await warehouse('SELECT hostname, status, status_reason FROM raw.devices WHERE device_id = 2');
    assert.deepEqual(d, { hostname: 'sw2.example.net', status: false, status_reason: 'icmp' });
    const [e] = await warehouse('SELECT COUNT(*)::INTEGER AS n, MAX(event_id)::INTEGER AS last FROM raw.eventlog');
    assert.deepEqual(e, { n: 502, last: 502 });
  },
});
