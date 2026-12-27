'use strict';
// End to end against recorded Netdata answers (tests/recorded/netdataApi.js,
// sample data written by hand in the shape of Netdata's Agent API
// documentation, not captured from a real Agent): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one busy answer on the way),
// then a new chart, alert and log entry and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNetdataApi, ORIGIN } = require('./recorded/netdataApi');
const connector = require('../main');

const api = createNetdataApi();

runRecordedApiSuite({
  name: 'Netdata',
  type: 'source-netdata',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/` },
  badConfig: { url: `${ORIGIN}/nothing` },
  badMessage: /No Netdata Agent API at that address/,
  streams: ['info', 'charts', 'alerts', 'alert_log'],
  first: { info: 1, charts: 2, alerts: 1, alert_log: 2 },
  // Every stream is read whole each time.
  second: { info: 1, charts: 3, alerts: 2, alert_log: 3 },
  after: async ({ warehouse }) => {
    const [i] = await warehouse('SELECT version, cores_total::INTEGER AS cores, ram_total::BIGINT AS ram FROM raw.info');
    assert.deepEqual(i, { version: 'v2.1.0', cores: 4, ram: 8589934592n });
    const [a] = await warehouse("SELECT name, status, chart FROM raw.alerts WHERE key = 'system.ram.ram_in_use'");
    assert.deepEqual(a, { name: 'ram_in_use', status: 'WARNING', chart: 'system.ram' });
    const [l] = await warehouse("SELECT status, strftime(\"when\", '%Y-%m-%dT%H:%M:%S') AS t FROM raw.alert_log WHERE unique_id = 1003");
    assert.deepEqual(l, { status: 'CRITICAL', t: '2026-12-20T10:06:43' });
  },
});
