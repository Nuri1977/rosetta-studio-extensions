'use strict';
// Recorded Nautobot REST API 2.x for the tests, written by hand in the shape
// of Nautobot's API documentation (docs.nautobot.com, REST API overview); NOT
// captured from a real instance. Every name, ID and address in it is made up.
//
// Authorization: Token <key>. Lists are { count, next, previous, results },
// paged with limit and offset; next is a full link. last_updated__gte filters.

const ORIGIN = 'https://nautobot.example.com';
const TOKEN = 'nautobot_recorded';

const createNautobotApi = () => {
  let calls = 0;
  const id = (p, k) => `${p}000000-0000-4000-8000-${String(k).padStart(12, '0')}`;
  const t = (k) => `2026-10-01T08:${String(Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}.000000Z`;
  const base = (p, k) => ({ id: id(p, k), object_type: 'x', url: `${ORIGIN}/api/x/${id(p, k)}/`, status: { id: 's', name: 'Active' }, custom_fields: {}, tags: [{ id: 't', name: 'core' }], created: '2026-09-01T10:00:00.000000Z', last_updated: t(k) });
  const loc = { id: id('a', 1), name: 'DC1' };
  const data = {
    '/api/dcim/locations/': [{ ...base('a', 1), name: 'DC1', location_type: { name: 'Site' }, parent: null, tenant: null, facility: 'F1', time_zone: 'Europe/Skopje', physical_address: '', latitude: 41.99, longitude: 21.43, description: '' }],
    '/api/dcim/racks/': [{ ...base('b', 1), name: 'R1', location: loc, rack_group: null, tenant: null, role: null, serial: '', asset_tag: null, u_height: 42, type: '4-post-cabinet' }],
    '/api/dcim/devices/': Array.from({ length: 501 }, (_, i) => ({ ...base('c', i + 1), name: `leaf-${i + 1}`, device_type: { model: 'DCS-7050' }, role: { name: 'Leaf' }, platform: { name: 'EOS' }, location: loc, rack: { id: id('b', 1), name: 'R1' }, tenant: null, serial: `S${i + 1}`, asset_tag: null, position: 10, face: 'front', primary_ip4: i === 0 ? { address: '10.0.4.1/24' } : null, primary_ip6: null, comments: '' })),
    '/api/dcim/interfaces/': [{ ...base('d', 1), name: 'Ethernet1', device: { id: id('c', 1), name: 'leaf-1' }, type: '10gbase-x-sfpp', enabled: true, mtu: 9214, mac_address: 'AA:BB:CC:00:00:01', mgmt_only: false, mode: 'access', description: '' }],
    '/api/ipam/prefixes/': [{ ...base('e', 1), prefix: '10.0.4.0/24', type: 'network', ip_version: 4, namespace: { name: 'Global' }, tenant: null, vlan: null, role: null, description: '' }],
    '/api/ipam/ip-addresses/': [{ ...base('f', 1), address: '10.0.4.1/24', host: '10.0.4.1', mask_length: 24, type: 'host', ip_version: 4, dns_name: 'leaf-1.example.net', tenant: null, role: null, description: '' }],
    '/api/ipam/vlans/': [{ ...base('g', 1), vid: 100, name: 'servers', vlan_group: null, tenant: null, role: null, description: '' }],
    '/api/tenancy/tenants/': [{ ...base('h', 1), name: 'Acme', tenant_group: null, description: '' }],
    '/api/virtualization/virtual-machines/': [{ ...base('i', 1), name: 'vm-1', cluster: { id: 'c1', name: 'Cluster 1' }, tenant: { id: id('h', 1), name: 'Acme' }, role: null, platform: null, vcpus: 2.0, memory: 4096, disk: 40, primary_ip4: null }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 403, json: { detail: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/api/status/') return { json: { 'nautobot-version': '2.3.4', 'python-version': '3.12' } };
    const list = data[req.path];
    if (!list) return { status: 404, json: { detail: 'Not found.' } };
    const since = req.query.get('last_updated__gte');
    const rows = since ? list.filter((r) => Date.parse(r.last_updated) >= Date.parse(since)) : list;
    const limit = Number(req.query.get('limit') || 50); const offset = Number(req.query.get('offset') || 0);
    const next = offset + limit < rows.length ? `${ORIGIN}${req.path}?depth=1&limit=${limit}&offset=${offset + limit}${since ? `&last_updated__gte=${encodeURIComponent(since)}` : ''}` : null;
    return { json: { count: rows.length, next, previous: null, results: rows.slice(offset, offset + limit) } };
  };
  const advance = () => { data['/api/dcim/devices/'][4].name = 'leaf-5-renamed'; data['/api/dcim/devices/'][4].last_updated = '2026-10-02T09:00:00.000000Z'; data['/api/tenancy/tenants/'].push({ ...base('h', 2), name: 'Globex', tenant_group: null, description: '', last_updated: '2026-10-02T09:00:00.000000Z' }); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createNautobotApi, ORIGIN };
