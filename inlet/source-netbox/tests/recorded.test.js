'use strict';
// End to end against recorded NetBox answers (tests/recorded/netboxApi.js,
// sample data written by hand in the shape of NetBox's REST API documentation,
// not captured from a real NetBox): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a renamed device and a new tenant, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNetboxApi, ORIGIN } = require('./recorded/netboxApi');
const connector = require('../main');

const api = createNetboxApi();

runRecordedApiSuite({
  name: 'NetBox',
  type: 'source-netbox',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/ `, api_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, api_token: 'wrong' },
  badMessage: /NetBox refused the API token \(Invalid token\)/,
  streams: ['sites', 'racks', 'devices', 'prefixes', 'ip_addresses', 'vlans', 'tenants', 'virtual_machines'],
  first: { sites: 2, racks: 3, devices: 12, prefixes: 2, ip_addresses: 1205, vlans: 2, tenants: 1, virtual_machines: 3 },
  // Only what changed since the saved cursor (the last record again, as the filter is gte).
  second: { sites: 1, racks: 1, devices: 2, prefixes: 1, ip_addresses: 1, vlans: 1, tenants: 2, virtual_machines: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/ipam/ip-addresses/' && r.query.get('offset') === '1000' && r.query.get('limit') === '1000'));
    assert.ok(requests.some((r) => r.path === '/api/dcim/devices/' && r.query.get('last_updated__gte')));
    const [d] = await warehouse('SELECT name, rack_id::INTEGER AS rack_id, status, device_model, primary_ip FROM raw.devices WHERE id = 1');
    assert.deepEqual(d, { name: 'sw-1', rack_id: 1, status: 'active', device_model: 'EX4300', primary_ip: '10.0.0.1/24' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.devices WHERE name = 'sw-renamed'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.tenants'), 2);
  },
});
