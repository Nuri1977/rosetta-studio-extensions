'use strict';
// End to end against recorded Meraki answers (tests/recorded/merakiApi.js,
// sample data written by hand in the shape of the Dashboard API v1, not
// captured from a real organization): check, discover, a first sync of every
// stream into a DuckDB warehouse (two pages of devices through the Link
// header, with one 429 answer on the way), then a renamed device, a new one
// and five new configuration changes, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMerakiApi, ORIGIN, ORG } = require('./recorded/merakiApi');
const connector = require('../main');

const api = createMerakiApi();

runRecordedApiSuite({
  name: 'Cisco Meraki',
  type: 'source-meraki',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, organization_id: ` ${ORG} `, base_url: `${ORIGIN}/api/v1/`, start_date: '2026-12-01' },
  badConfig: { api_key: 'wrong', organization_id: ORG, base_url: `${ORIGIN}/api/v1` },
  badMessage: /Meraki refused the API key \(Invalid API key\)/,
  streams: ['organizations', 'networks', 'devices', 'device_statuses', 'inventory', 'admins', 'configuration_changes'],
  first: { organizations: 2, networks: 3, devices: 1200, device_statuses: 1200, inventory: 1200, admins: 3, configuration_changes: 30 },
  // Changes from the last time saved (that one again, and five new).
  second: { organizations: 2, networks: 3, devices: 1201, device_statuses: 1201, inventory: 1201, admins: 3, configuration_changes: 6 },
  after: async ({ warehouse, n }) => {
    const [d] = await warehouse("SELECT name, product_type, lat FROM raw.devices WHERE serial = 'Q2XX-0001-AAAA'");
    assert.deepEqual(d, { name: 'Lobby AP', product_type: 'wireless', lat: 37.4 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.devices'), 1201);
    assert.equal(await n('SELECT count(*) AS n FROM raw.configuration_changes'), 35);
    assert.equal(await n('SELECT count(*) AS n FROM raw.configuration_changes WHERE network_id IS NULL'), 8);
    assert.equal(await n("SELECT count(*) AS n FROM raw.device_statuses WHERE status = 'offline'"), 25);
    assert.equal(await n('SELECT count(*) AS n FROM raw.admins WHERE two_factor_auth_enabled'), 2);
    assert.match(api.t0s[0], /^2026-12-01T00:00:00(\.000)?Z$/);
  },
});
