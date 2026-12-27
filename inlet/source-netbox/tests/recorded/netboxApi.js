'use strict';
// Recorded NetBox REST API for the tests, written by hand in the shape of
// NetBox's REST API documentation (netboxlabs.com/docs/netbox/integrations/rest-api);
// NOT captured from a real NetBox. Every name and address in it is made up.
//
// Authorization: Token <token>. Lists are { count, next, previous, results }
// and take limit, offset, ordering and filters such as last_updated__gte.
// Errors are { detail }.

const ORIGIN = 'https://netbox.example.com';
const TOKEN = '0123456789abcdef0123456789abcdef01234567';
const HOUR = 3600 * 1000;

const createNetboxApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const ch = (value) => ({ value, label: String(value) });
  const ref = (id) => (id ? { id, url: `${ORIGIN}/api/x/${id}/`, display: `#${id}`, name: `n${id}` } : null);
  const meta = (id, k) => ({ id, url: `${ORIGIN}/api/x/${id}/`, display: `#${id}`, custom_fields: { owner: 'ops' }, tags: [{ id: 1, name: 'core', slug: 'core' }], created: iso(T0 + k * HOUR), last_updated: iso(T0 + (k + 1) * HOUR) });
  const data = {
    'dcim/sites': [1, 2].map((id) => ({ ...meta(id, id), name: `Site ${id}`, slug: `site-${id}`, status: ch('active'), region: ref(1), group: null, tenant: ref(1), facility: 'DC-A', time_zone: 'Europe/Berlin', physical_address: '1 Example St', latitude: 52.5, longitude: 13.4, description: '' })),
    'dcim/racks': [1, 2, 3].map((id) => ({ ...meta(id, id + 2), name: `R${id}`, site: ref(1), location: null, tenant: null, status: ch('active'), role: ref(2), serial: '', asset_tag: null, u_height: 42, description: '' })),
    'dcim/devices': Array.from({ length: 12 }, (_, k) => ({ ...meta(k + 1, k + 6), name: `sw-${k + 1}`, device_type: { ...ref(3), model: 'EX4300' }, role: ref(4), site: ref(1), location: null, rack: ref((k % 3) + 1), position: k + 1, face: ch('front'), tenant: ref(1), platform: ref(5), serial: `SN${k}`, asset_tag: null, status: ch(k === 3 ? 'planned' : 'active'), primary_ip: k === 0 ? { id: 1, address: '10.0.0.1/24', family: 4 } : null, description: '' })),
    'ipam/prefixes': [1, 2].map((id) => ({ ...meta(id, id + 20), prefix: `10.${id}.0.0/16`, family: ch(4), vrf: null, tenant: ref(1), vlan: ref(1), status: ch('active'), role: null, is_pool: false, mark_utilized: false, description: '' })),
    'ipam/ip-addresses': Array.from({ length: 1205 }, (_, k) => ({ ...meta(k + 1, k + 30), address: `10.0.${Math.floor(k / 250)}.${(k % 250) + 1}/24`, family: ch(4), vrf: null, tenant: null, status: ch('active'), role: null, assigned_object_type: k % 2 ? 'dcim.interface' : null, assigned_object_id: k % 2 ? k : null, dns_name: '', description: '' })),
    'ipam/vlans': [1, 2].map((id) => ({ ...meta(id, id + 3), vid: 100 + id, name: `vlan${id}`, site: ref(1), group: null, tenant: null, status: ch('active'), role: null, description: '' })),
    'tenancy/tenants': [1].map((id) => ({ ...meta(id, 1), name: 'Acme', slug: 'acme', group: null, description: '' })),
    'virtualization/virtual-machines': [1, 2, 3].map((id) => ({ ...meta(id, id + 9), name: `vm-${id}`, status: ch('active'), site: ref(1), cluster: ref(2), role: null, tenant: ref(1), platform: ref(5), vcpus: 2.5, memory: 4096, disk: 80, description: '' })),
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 403, json: { detail: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    const m = req.path.match(/^\/api\/([\w-]+\/[\w-]+)\/$/);
    if (!m || !data[m[1]]) return { status: 404, json: { detail: 'Not found.' } };
    let all = data[m[1]];
    const since = req.query.get('last_updated__gte');
    if (since) all = all.filter((r) => r.last_updated >= since);
    if (req.query.get('ordering') !== 'id') all = [...all].reverse();
    const limit = Math.min(Number(req.query.get('limit') || 50), 1000);
    const offset = Number(req.query.get('offset') || 0);
    return { json: { count: all.length, next: null, previous: null, results: all.slice(offset, offset + limit) } };
  };
  const advance = () => {
    const d = data['dcim/devices'];
    d[1] = { ...d[1], name: 'sw-renamed', last_updated: iso(Date.now()) };
    data['tenancy/tenants'].push({ ...meta(2, 0), name: 'Globex', slug: 'globex', group: null, description: '', last_updated: iso(Date.now()) });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createNetboxApi, ORIGIN };
