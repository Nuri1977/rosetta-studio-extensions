'use strict';
// Recorded Meraki Dashboard API v1 for the tests, written by hand in the shape
// of Cisco's API documentation; NOT captured from a real organization. Every
// device and admin in it is made up.
//
// Authorization: Bearer <key>. Lists page with perPage and startingAfter, and
// give the next page in a Link header (rel=next); errors are { errors: [..] }.

const ORIGIN = 'https://api.meraki.example';
const KEY = 'meraki_recorded_key';
const ORG = '549236';
const T0 = Date.parse('2026-12-01T00:00:00Z');
const at = (m) => new Date(T0 + m * 60000).toISOString();

const createMerakiApi = () => {
  let calls = 0;
  const t0s = [];
  const dev = (k, name = `AP ${k}`) => ({ serial: `Q2XX-${String(k).padStart(4, '0')}-AAAA`, name, mac: `00:18:0a:00:${String(Math.floor(k / 100)).padStart(2, '0')}:${String(k % 100).padStart(2, '0')}`, networkId: `N_${k % 3}`, productType: k % 2 ? 'wireless' : 'switch', model: k % 2 ? 'MR46' : 'MS120-8', address: '1 Main St', lat: 37.4, lng: -122.1, notes: '', tags: ['floor-1'], lanIp: `10.0.${Math.floor(k / 250)}.${k % 250}`, firmware: 'wireless-29-7', configurationUpdatedAt: at(k) });
  const devices = Array.from({ length: 1200 }, (_, i) => dev(i + 1));
  const status = (d, k) => ({ serial: d.serial, name: d.name, mac: d.mac, networkId: d.networkId, status: k % 50 ? 'online' : 'offline', publicIp: '203.0.113.5', lanIp: d.lanIp, gateway: '10.0.0.1', productType: d.productType, model: d.model, lastReportedAt: at(k + 100) });
  const inv = (d, k) => ({ serial: d.serial, mac: d.mac, networkId: d.networkId, model: d.model, name: d.name, productType: d.productType, orderNumber: `4C0${k % 7}`, claimedAt: at(k), licenseExpirationDate: '2028-12-01T00:00:00Z', countryCode: 'US' });
  const orgs = [{ id: ORG, name: 'Acme Corp', url: 'https://n1.meraki.com/o/abc/manage/organization/overview', api: { enabled: true }, licensing: { model: 'co-term' }, cloud: { region: { name: 'North America' } }, management: { details: [] } }, { id: '549237', name: 'Acme Labs', url: 'https://n1.meraki.com/o/def/manage/organization/overview', api: { enabled: true }, licensing: { model: 'per-device' }, cloud: { region: { name: 'North America' } }, management: { details: [] } }];
  const networks = [0, 1, 2].map((k) => ({ id: `N_${k}`, organizationId: ORG, name: ['HQ', 'Branch', 'Warehouse'][k], productTypes: ['wireless', 'switch'], timeZone: 'America/Los_Angeles', tags: [], notes: '', url: 'https://n1.meraki.com/x', isBoundToConfigTemplate: false }));
  const admins = [1, 2, 3].map((k) => ({ id: `adm${k}`, name: `Admin ${k}`, email: `admin${k}@example.com`, orgAccess: k === 1 ? 'full' : 'read-only', accountStatus: 'ok', twoFactorAuthEnabled: k !== 3, hasApiKey: k === 1, lastActive: at(k * 1000), authenticationMethod: 'Email', networks: [], tags: [] }));
  const change = (k) => ({ ts: at(k * 60), adminName: 'Admin 1', adminEmail: 'admin1@example.com', adminId: 'adm1', networkName: k % 4 ? 'HQ' : null, networkId: k % 4 ? 'N_0' : null, ssidName: null, ssidNumber: null, page: 'via API', label: `Setting ${k}`, oldValue: 'a', newValue: 'b' });
  const changes = Array.from({ length: 30 }, (_, i) => change(i + 1));
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: ['Invalid API key'] } };
    calls += 1;
    if (calls === 4) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: ['API rate limit exceeded for organization'] } };
    const per = Number(req.query.get('perPage') || 1000);
    const after = req.query.get('startingAfter');
    const page = (rows, key) => {
      const from = after ? rows.findIndex((r) => r[key] === after) + 1 : 0;
      const out = rows.slice(from, from + per);
      const headers = {};
      if (from + per < rows.length) {
        const q = new URLSearchParams(req.query); q.set('startingAfter', out[out.length - 1][key]);
        headers.link = `<${ORIGIN}${req.path}?${q}>; rel=next`;
      }
      return { headers, json: out };
    };
    const base = `/api/v1/organizations/${ORG}`;
    switch (req.path) {
      case base: return { json: orgs[0] };
      case '/api/v1/organizations': return page(orgs, 'id');
      case `${base}/networks`: return page(networks, 'id');
      case `${base}/devices`: return page(devices, 'serial');
      case `${base}/devices/statuses`: return page(devices.map(status), 'serial');
      case `${base}/inventory/devices`: return page(devices.map(inv), 'serial');
      case `${base}/admins`: return { json: admins };
      case `${base}/configurationChanges`: {
        const t0 = req.query.get('t0'); t0s.push(t0);
        const rows = changes.filter((c) => !t0 || Date.parse(c.ts) >= Date.parse(t0)).sort((a, b) => b.ts.localeCompare(a.ts));
        return page(rows.map((r) => ({ ...r, _k: `${r.ts}${r.label}` })), '_k');
      }
      default: return { status: 404, json: { errors: ['Not found'] } };
    }
  };
  const advance = () => { devices[0] = dev(1, 'Lobby AP'); devices.push(dev(1201)); for (let k = 31; k <= 35; k += 1) changes.push(change(k)); };
  return { handler, key: KEY, advance, t0s };
};

module.exports = { createMerakiApi, ORIGIN, ORG };
