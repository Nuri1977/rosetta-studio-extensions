'use strict';
// End to end against recorded Nautobot answers (tests/recorded/nautobotApi.js,
// sample data written by hand in the shape of Nautobot's API documentation,
// not captured from a real instance): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a changed device and a new tenant, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNautobotApi, ORIGIN } = require('./recorded/nautobotApi');
const connector = require('../main');

const api = createNautobotApi();
const all = ['locations', 'racks', 'devices', 'interfaces', 'prefixes', 'ip_addresses', 'vlans', 'tenants', 'virtual_machines'];
const counts = (o) => Object.fromEntries(all.map((s) => [s, o[s] ?? 1]));

runRecordedApiSuite({
  name: 'Nautobot',
  type: 'source-nautobot',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, api_token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_token: 'wrong' },
  badMessage: /Nautobot refused the API token/,
  streams: all,
  first: counts({ devices: 501 }),
  // Each stream asks only for what changed since its saved last_updated (that row again, plus the changes).
  second: counts({ devices: 2, tenants: 2 }),
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/dcim/devices/' && r.query.get('offset') === '500'));
    const [d] = await warehouse("SELECT name, role, location_name, primary_ip4, tags FROM raw.devices WHERE serial = 'S1'");
    assert.deepEqual({ ...d, tags: JSON.parse(d.tags) }, { name: 'leaf-1', role: 'Leaf', location_name: 'DC1', primary_ip4: '10.0.4.1/24', tags: ['core'] });
    const [r] = await warehouse("SELECT name FROM raw.devices WHERE serial = 'S5'");
    assert.equal(r.name, 'leaf-5-renamed');
  },
});
