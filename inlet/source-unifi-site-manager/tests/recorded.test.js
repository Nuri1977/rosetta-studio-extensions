'use strict';
// End to end against recorded UniFi Site Manager answers
// (tests/recorded/unifiApi.js, sample data written by hand in the shape of the
// API's documentation, not captured from a real account): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a new site, device and metric hour and a second
// sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUnifiApi, ORIGIN } = require('./recorded/unifiApi');
const connector = require('../main');

const api = createUnifiApi();

runRecordedApiSuite({
  name: 'UniFi Site Manager',
  type: 'source-unifi-site-manager',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /UniFi refused the API key/,
  streams: ['hosts', 'sites', 'devices', 'isp_metrics'],
  first: { hosts: 2, sites: 1, devices: 2, isp_metrics: 2 },
  // Every stream is read whole each time.
  second: { hosts: 2, sites: 2, devices: 3, isp_metrics: 3 },
  after: async ({ warehouse }) => {
    const [d] = await warehouse("SELECT d.name, d.status, h.name AS host FROM raw.devices d JOIN raw.hosts h ON h.id = d.host_id WHERE d.id = 'D03'");
    assert.deepEqual(d, { name: 'Garden AP', status: 'offline', host: 'Home' });
    const [m] = await warehouse("SELECT avg_latency::INTEGER AS lat, isp_name FROM raw.isp_metrics WHERE metric_time = TIMESTAMPTZ '2026-12-20 10:00:00+00'");
    assert.deepEqual(m, { lat: 11, isp_name: 'Example ISP' });
    const [s] = await warehouse("SELECT name, timezone FROM raw.sites WHERE site_id = 'S2'");
    assert.deepEqual(s, { name: 'Home', timezone: 'Europe/Skopje' });
  },
});
