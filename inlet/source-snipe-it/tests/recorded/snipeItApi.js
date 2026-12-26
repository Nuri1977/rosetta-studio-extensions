'use strict';
// Recorded Snipe-IT REST API (v1) for the tests, written by hand in the shape
// of Snipe-IT's API reference (snipe-it.readme.io); NOT captured from a real
// server. Every name in it is made up.
//
// Bearer personal access token on <server>/api/v1. Lists answer
// { total, rows: [...] } and take limit, offset, sort and order. Dates are
// { datetime, formatted }. Errors are { status: 'error', messages }; one 429.

const ORIGIN = 'https://assets.example.com';
const KEY = 'snipe_recorded_token';
const DAY = 24 * 3600000;
const when = (t) => { const s = new Date(t).toISOString().slice(0, 19).replace('T', ' '); return { datetime: s, formatted: s }; };

const createSnipeItApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const hardware = [];
  const addAsset = (k) => hardware.push({ id: k + 1, name: `Laptop ${k}`, asset_tag: `A${String(k).padStart(5, '0')}`, serial: `SN${k}`, model: { id: 3, name: 'MacBook Pro 14' }, model_number: 'A2442', status_label: { id: 1, name: k % 4 ? 'Deployed' : 'Ready to Deploy', status_meta: k % 4 ? 'deployed' : 'deployable' }, category: { name: 'Laptops' }, manufacturer: { name: 'Apple' }, location: { name: 'Skopje' }, company: null, assigned_to: k % 4 ? { id: 7, type: 'user', name: 'Ana Admin' } : null, purchase_cost: '1999.00', purchase_date: { date: '2026-01-05', formatted: '2026-01-05' }, warranty_months: '36 months', custom_fields: k % 5 ? {} : { RAM: { value: '32GB' } }, created_at: when(T0 + k * DAY / 10), updated_at: when(T0 + k * DAY / 10) });
  for (let k = 0; k < 1100; k += 1) addAsset(k);
  const licenses = [{ id: 1, name: 'Office', manufacturer: { name: 'Contoso' }, product_key: 'XXXX', seats: 50, free_seats_count: 12, expiration_date: { date: '2027-12-31', formatted: '2027-12-31' }, purchase_cost: '500.00', category: { name: 'Office' }, created_at: when(T0), updated_at: when(T0) }];
  const users = [{ id: 7, username: 'ana', name: 'Ana Admin', email: 'ana@acme.example', employee_num: 'E7', jobtitle: 'IT', department: { name: 'IT' }, location: { name: 'Skopje' }, activated: true, assets_count: 825, licenses_count: 1, created_at: when(T0), updated_at: when(T0) }];
  const locations = [{ id: 1, name: 'Skopje', city: 'Skopje', state: null, country: 'MK', assets_count: 1100, parent: null, created_at: when(T0), updated_at: when(T0) }];
  const models = [{ id: 3, name: 'MacBook Pro 14', model_number: 'A2442', manufacturer: { name: 'Apple' }, category: { name: 'Laptops' }, assets_count: 1100, created_at: when(T0), updated_at: when(T0) }];
  const page = (rows, q) => {
    const limit = Number(q.get('limit') || 50);
    const off = Number(q.get('offset') || 0);
    return { json: { total: rows.length, rows: rows.slice(off, off + limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { status: 'error', messages: 'Unauthorized', payload: null } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 'error', messages: 'Too Many Requests' } };
    if (req.path === '/api/v1/users/me') return { json: users[0] };
    const rows = { '/api/v1/hardware': hardware, '/api/v1/licenses': licenses, '/api/v1/users': users, '/api/v1/locations': locations, '/api/v1/models': models }[req.path];
    if (rows) return page(rows, req.query);
    return { status: 404, json: { status: 'error', messages: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => addAsset(1100) };
};

module.exports = { createSnipeItApi, ORIGIN };
