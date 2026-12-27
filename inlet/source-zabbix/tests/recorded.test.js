'use strict';
// End to end against recorded Zabbix answers (tests/recorded/zabbixApi.js,
// sample data written by hand in the shape of Zabbix's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// event, a closed problem and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createZabbixApi, ORIGIN } = require('./recorded/zabbixApi');
const connector = require('../main');

const api = createZabbixApi();

runRecordedApiSuite({
  name: 'Zabbix',
  type: 'source-zabbix',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api_jsonrpc.php`, token: ` ${api.key} `, start_date: '2026-12-01' },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Zabbix refused the request \(Not authorized/,
  streams: ['host_groups', 'hosts', 'triggers', 'problems', 'events', 'maintenances', 'users'],
  first: { host_groups: 1, hosts: 1, triggers: 1, problems: 1, events: 1001, maintenances: 1, users: 1 },
  // Events read again from the last one's time; the rest whole.
  second: { host_groups: 1, hosts: 1, triggers: 1, problems: 0, events: 2, maintenances: 1, users: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.body && r.body.method === 'event.get' && r.body.params.eventid_from === 1001));
    const [h] = await warehouse("SELECT host, status::INTEGER AS status, interfaces->>'$[0].ip' AS ip, hostgroups->>'$[0].name' AS g FROM raw.hosts");
    assert.deepEqual(h, { host: 'web-1', status: 0, ip: '192.0.2.10', g: 'Linux servers' });
    const [e] = await warehouse("SELECT acknowledged, severity::INTEGER AS severity, strftime(clock, '%Y-%m-%dT%H:%M:%S') AS t FROM raw.events WHERE eventid = '1'");
    assert.deepEqual(e, { acknowledged: true, severity: 4, t: '2026-12-01T10:00:00' });
    const [t] = await warehouse("SELECT priority::INTEGER AS priority, value::INTEGER AS value, strftime(lastchange, '%Y-%m-%d') AS d FROM raw.triggers");
    assert.deepEqual(t, { priority: 4, value: 1, d: '2026-12-20' });
  },
});
