'use strict';
// Recorded Kandji API for the tests, written by hand in the shape of Kandji's
// API documentation (api-docs.kandji.io); NOT captured from a real tenant.
// Every name, serial and address in it is made up.
//
// Authorization: Bearer <token>. /devices answers a plain array (limit 300 at
// most, offset); blueprints and users answer { count, next, previous, results };
// the audit log answers { next, previous, results } and pages with a cursor in
// the next link. Errors are { detail }.

const ORIGIN = 'https://acme.api.eu.kandji.io';
const TOKEN = '00000000-1111-2222-3333-444444444444';
const HOUR = 3600 * 1000;

const createKandjiApi = () => {
  let calls = 0;
  const T0 = Date.now() - 10 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const uuid = (k) => `00000000-0000-4000-8000-${String(k).padStart(12, '0')}`;
  const data = {
    devices: Array.from({ length: 450 }, (_, k) => ({ device_id: uuid(k + 1), device_name: `Mac ${k}`, model: 'MacBook Pro (14-inch, 2023)', serial_number: `C02X${k}`, platform: 'Mac', os_version: '15.2', asset_tag: '', blueprint_id: uuid(9001), blueprint_name: 'Staff', user: k % 5 ? { email: `u${k}@example.com`, name: `User ${k}`, id: String(k), is_archived: false } : '', mdm_enabled: true, agent_installed: true, agent_version: '5.2.0', is_missing: false, is_removed: false, lost_mode_status: '', tags: ['staff'], last_check_in: iso(T0 + k * 60000), first_enrollment: iso(T0), last_enrollment: iso(T0) })),
    blueprints: [{ id: uuid(9001), name: 'Staff', description: '', color: 'aqua-800', icon: 'ss-laptop', computers_count: 450, enrollment_code: { code: '123456', is_active: true } }],
    users: [1, 2].map((k) => ({ id: uuid(800 + k), name: `User ${k}`, email: `u${k}@example.com`, active: true, archived: false, deprecated_user: false, department: 'Ops', job_title: 'Engineer', device_count: 1, integration: { id: 1, name: 'Okta', type: 'okta' }, created_at: iso(T0), updated_at: iso(T0 + HOUR) })),
    events: Array.from({ length: 700 }, (_, k) => ({ id: uuid(5000 + k), action: k % 2 ? 'updated' : 'created', occurred_at: iso(T0 + k * 60000), actor_id: uuid(801), actor_type: 'user', target_id: uuid(9001), target_type: 'blueprint', target_component: 'Library item', new_state: { name: 'Staff' }, metadata: {} })),
  };
  const page = (all, q) => { const limit = Math.min(Number(q.get('limit') || 300), 300); const offset = Number(q.get('offset') || 0); return all.slice(offset, offset + limit); };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    const q = req.query;
    if (req.path === '/api/v1/devices') return { json: page(data.devices, q) };
    if (req.path === '/api/v1/blueprints' || req.path === '/api/v1/users') { const all = data[req.path.slice(8)]; return { json: { count: all.length, next: null, previous: null, results: page(all, q) } }; }
    if (req.path === '/api/v1/audit/events') {
      if (q.get('sort_by') !== 'occurred_at') return { status: 400, json: { detail: 'sort_by' } };
      const since = q.get('start_date');
      const all = data.events.filter((e) => !since || e.occurred_at >= since);
      const limit = Math.min(Number(q.get('limit') || 100), 500);
      const at = Number(q.get('cursor') || 0);
      const next = at + limit < all.length ? `${ORIGIN}/api/v1/audit/events?limit=${limit}&sort_by=occurred_at&cursor=${at + limit}${since ? `&start_date=${encodeURIComponent(since)}` : ''}` : null;
      return { json: { next, previous: null, results: all.slice(at, at + limit) } };
    }
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { data.devices[0] = { ...data.devices[0], device_name: 'Renamed' }; data.events.push({ ...data.events[0], id: uuid(9999), action: 'deleted', occurred_at: iso(Date.now()) }); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createKandjiApi, ORIGIN };
