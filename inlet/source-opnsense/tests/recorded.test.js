'use strict';
// End to end against recorded OPNsense answers (tests/recorded/opnsenseApi.js,
// sample data written by hand in the shape of the OPNsense API reference, not
// captured from a real firewall): check, discover, a first sync of every
// stream into a DuckDB warehouse (two pages of DHCP leases, with one 503
// answer on the way), then a new lease and a gateway back online, and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpnsenseApi, ORIGIN } = require('./recorded/opnsenseApi');
const connector = require('../main');

const api = createOpnsenseApi();

runRecordedApiSuite({
  name: 'OPNsense',
  type: 'source-opnsense',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, api_key: ` ${api.key} `, api_secret: api.secret },
  badConfig: { url: ORIGIN, api_key: api.key, api_secret: 'wrong' },
  badMessage: /OPNsense refused the API key or secret \(Authentication Failed\)/,
  streams: ['firewall_aliases', 'firewall_rules', 'dhcp_leases', 'arp_table', 'gateways', 'dns_host_overrides'],
  first: { firewall_aliases: 2, firewall_rules: 1, dhcp_leases: 620, arp_table: 2, gateways: 2, dns_host_overrides: 1 },
  // Every stream is read whole each time.
  second: { firewall_aliases: 2, firewall_rules: 1, dhcp_leases: 621, arp_table: 2, gateways: 2, dns_host_overrides: 1 },
  after: async ({ warehouse, n }) => {
    assert.equal(await n('SELECT count(DISTINCT address) AS n FROM raw.dhcp_leases'), 621);
    const [l] = await warehouse("SELECT client_hostname, if_descr FROM raw.dhcp_leases WHERE hostname = 'host-1'");
    assert.deepEqual(l, { client_hostname: 'host-1', if_descr: 'LAN' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.gateways WHERE status_translated = 'Online'"), 2);
    assert.equal(await n('SELECT count(*) AS n FROM raw.arp_table WHERE permanent'), 1);
  },
});
