'use strict';
// Recorded OPNsense API for the tests, written by hand in the shape of the
// OPNsense API reference (docs.opnsense.org/development/api.html and its
// module pages); NOT captured from a real firewall. Every address and name in
// it is made up.
//
// Basic authentication with the key and secret on /api/…. Search endpoints
// take { current, rowCount, searchPhrase } by POST and answer { rows,
// rowCount, total, current }.

const ORIGIN = 'https://fw.example.com';
const KEY = 'opn_recorded_key';
const SECRET = 'opn_recorded_secret';

const createOpnsenseApi = () => {
  let calls = 0;
  const lease = (k) => ({ address: `192.168.1.${Math.floor(k / 250)}.${k % 250}`.replace(/^192\.168\.1\.(\d+)\./, (s, a) => `192.168.${1 + Number(a)}.`), starts: '2026/12/24 08:00:00', ends: '2026/12/25 08:00:00', cltt: '', binding: 'active', uid: '', 'client-hostname': `host-${k}`, type: 'dynamic', status: k % 9 ? 'online' : 'offline', descr: '', mac: `00:11:22:33:${String(Math.floor(k / 100)).padStart(2, '0')}:${String(k % 100).padStart(2, '0')}`, hostname: `host-${k}`, state: 'active', man: 'Acme Devices', if: 'lan', if_descr: 'LAN' });
  const search = {
    '/api/firewall/alias/search_item': [{ uuid: 'al-1', enabled: '1', name: 'office_nets', type: 'Network(s)', description: 'Office', content: '10.1.0.0/16\n10.2.0.0/16', current_items: '2', last_updated: '' }, { uuid: 'al-2', enabled: '0', name: 'blocklist', type: 'URL Table (IPs)', description: '', content: 'https://lists.example.com/drop.txt', current_items: '1340', last_updated: '2026-12-24T03:00:00' }],
    '/api/firewall/filter/search_rule': [{ uuid: 'r-1', enabled: '1', sequence: '1', action: 'Pass', quick: '1', interface: 'lan', direction: 'in', ipprotocol: 'inet', protocol: 'TCP', source_net: 'office_nets', source_port: '', destination_net: 'any', destination_port: '443', gateway: '', log: '0', description: 'HTTPS out' }],
    '/api/dhcpv4/leases/search_lease': Array.from({ length: 620 }, (_, i) => lease(i + 1)),
    '/api/diagnostics/interface/search_arp': [{ mac: '00:11:22:33:00:01', ip: '192.168.1.1', intf: 'igb1', expired: false, expires: 1199, permanent: false, type: 'ethernet', manufacturer: 'Acme Devices', hostname: 'host-1', intf_description: 'LAN' }, { mac: 'aa:bb:cc:dd:ee:ff', ip: '192.168.1.254', intf: 'igb1', expired: false, expires: -1, permanent: true, type: 'ethernet', manufacturer: '', hostname: '', intf_description: 'LAN' }],
    '/api/unbound/settings/search_host_override': [{ uuid: 'h-1', enabled: '1', hostname: 'nas', domain: 'home.arpa', rr: 'A', server: '192.168.1.10', mxprio: '', mx: '', description: 'NAS' }],
  };
  const gateways = [{ name: 'WAN_DHCP', address: '203.0.113.1', status: 'none', status_translated: 'Online', loss: '0.0 %', delay: '4.1 ms', stddev: '0.3 ms', monitor: '203.0.113.1' }, { name: 'WAN2', address: '198.51.100.1', status: 'down', status_translated: 'Offline', loss: '100.0 %', delay: '~', stddev: '~', monitor: '198.51.100.1' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${KEY}:${SECRET}`).toString('base64')}`) return { status: 401, json: { status: 401, message: 'Authentication Failed' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'Service Unavailable' };
    if (req.path === '/api/routes/gateway/status' && req.method === 'GET') return { json: { items: gateways, status: 'ok' } };
    const rows = search[req.path];
    if (!rows || req.method !== 'POST') return { status: 404, json: { errorMessage: 'Endpoint not found', errorTitle: 'An error occurred' } };
    const b = req.body || {};
    const current = Number(b.current || 1);
    const count = Number(b.rowCount || 25);
    const page = count < 0 ? rows : rows.slice((current - 1) * count, current * count);
    return { json: { rows: page, rowCount: page.length, total: rows.length, current } };
  };
  const advance = () => { search['/api/dhcpv4/leases/search_lease'].push(lease(621)); gateways[1].status_translated = 'Online'; };
  return { handler, key: KEY, secret: SECRET, advance };
};

module.exports = { createOpnsenseApi, ORIGIN };
