'use strict';
// End to end against recorded Alertmanager answers (tests/recorded/alertmanagerApi.js,
// sample data written by hand in the shape of Alertmanager's API v2 spec, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one 503 answer on the way), then a new alert
// and an expired silence, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAlertmanagerApi, ORIGIN } = require('./recorded/alertmanagerApi');
const connector = require('../main');

const api = createAlertmanagerApi();

runRecordedApiSuite({
  name: 'Alertmanager',
  type: 'source-alertmanager',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v2/`, username: ` ${api.user} `, password: api.pass },
  badConfig: { url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /Alertmanager refused the sign-in/,
  streams: ['alerts', 'silences', 'alert_groups'],
  first: { alerts: 2, silences: 1, alert_groups: 2 },
  // Every stream is read whole each time.
  second: { alerts: 3, silences: 1, alert_groups: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT alertname, state FROM raw.alerts ORDER BY alertname');
    assert.deepEqual(rows, [{ alertname: 'DiskFull', state: 'active' }, { alertname: 'HighLatency', state: 'active' }, { alertname: 'InstanceDown', state: 'active' }]);
    const [s] = await warehouse("SELECT state, created_by FROM raw.silences WHERE id = 's-1'");
    assert.deepEqual(s, { state: 'expired', created_by: 'ops' });
    const [g] = await warehouse("SELECT receiver, group_labels->>'severity' AS severity FROM raw.alert_groups WHERE alertname = 'DiskFull'");
    assert.deepEqual(g, { receiver: 'oncall', severity: 'warning' });
  },
});
