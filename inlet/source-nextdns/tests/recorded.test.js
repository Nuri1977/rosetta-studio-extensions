'use strict';
// End to end against recorded NextDNS answers (tests/recorded/nextdnsApi.js,
// sample data written by hand in the shape of the NextDNS API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new query log and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNextdnsApi, ORIGIN } = require('./recorded/nextdnsApi');
const connector = require('../main');

const api = createNextdnsApi();

runRecordedApiSuite({
  name: 'NextDNS',
  type: 'source-nextdns',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /NextDNS refused the API key/,
  streams: ['profiles', 'logs', 'analytics_domains', 'analytics_status', 'analytics_devices', 'analytics_protocols'],
  first: { profiles: 2, logs: 4, analytics_domains: 4, analytics_status: 4, analytics_devices: 4, analytics_protocols: 4 },
  // Logs read again from an hour before the newest log; analytics counted again.
  second: { profiles: 2, logs: 5, analytics_domains: 6, analytics_status: 4, analytics_devices: 4, analytics_protocols: 4 },
  after: async ({ warehouse }) => {
    const [b] = await warehouse("SELECT profile_id, device_name, reasons FROM raw.logs WHERE status = 'blocked'");
    assert.equal(b.profile_id, 'abc123');
    assert.equal(b.device_name, 'Laptop');
    const [n] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.logs');
    assert.deepEqual(n, { n: 5 });
    const [d] = await warehouse("SELECT queries::INTEGER AS queries FROM raw.analytics_devices WHERE profile_id = 'def456' AND device_id = 'D1'");
    assert.deepEqual(d, { queries: 800 });
  },
});
