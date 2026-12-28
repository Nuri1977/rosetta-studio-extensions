'use strict';
// Recorded Motive API for the tests, written by hand in the shape of Motive's
// API reference (developer.gomotive.com); NOT captured from a real account.
// Every name in it is made up.
//
// X-Api-Key on https://api.gomotive.com. Lists answer
// { <kind>s: [{ <kind>: {...} }], pagination: { per_page, page_no, total } }
// and take per_page (100 at most) and page_no. Errors are { error_message };
// one 429 on the way.

const ORIGIN = 'https://api.gomotive.com';
const KEY = 'motive-recorded-key';
const DAY = 86400000;

const createMotiveApi = () => {
  let calls = 0;
  const T0 = Date.now() - 300 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const users = [];
  const addUser = (k) => users.push({ user: { id: 3000 + k, email: `driver${k}@example.com`, first_name: `Driver`, last_name: `${k}`, username: `driver${k}`, phone: null, role: k === 1 ? 'admin' : 'driver', status: k === 2 ? 'deactivated' : 'active', driver_company_id: `D${k}`, time_zone: 'Central Time (US & Canada)', duty_status: 'off_duty', eld_mode: 'logs', created_at: iso(T0 + k * 3600000), updated_at: iso(T0 + DAY + k * 3600000) } });
  for (let k = 1; k <= 120; k += 1) addUser(k);
  const vehicles = [{ vehicle: { id: 801, company_id: 77, number: 'T-801', status: 'active', vin: '3AKJHHDR7JSJM0001', make: 'Freightliner', model: 'Cascadia', year: '2019', license_plate_state: 'TX', license_plate_number: 'ABC123', fuel_type: 'diesel', ifta: true, metric_units: false, current_driver: { id: 3003, first_name: 'Driver', last_name: '3' }, eld_device: { id: 9, identifier: 'KT-0009', model: 'lbb-3.5' }, created_at: iso(T0), updated_at: iso(T0 + DAY) } }];
  const assets = [{ asset: { id: 61, name: 'Trailer 61', status: 'active', type: 'trailer', vin: '1JJV532D0JL000061', make: 'Wabash', model: 'Duraplate', year: '2018', license_plate_state: 'TX', license_plate_number: 'TRL61', created_at: iso(T0), updated_at: iso(T0) } }];
  const groups = [{ group: { id: 5, name: 'Dallas', company_id: 77, parent_id: null, created_at: iso(T0), updated_at: iso(T0) } }];
  const page = (key, rows, q) => {
    const size = Math.min(Number(q.get('per_page') || 25), 100);
    const no = Number(q.get('page_no') || 1);
    return { json: { [key]: rows.slice((no - 1) * size, no * size), pagination: { per_page: size, page_no: no, total: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { error_message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error_message: 'Too many requests' } };
    if (req.path === '/v1/users') return page('users', users, req.query);
    if (req.path === '/v1/vehicles') return page('vehicles', vehicles, req.query);
    if (req.path === '/v1/assets') return page('assets', assets, req.query);
    if (req.path === '/v1/groups') return page('groups', groups, req.query);
    return { status: 404, json: { error_message: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => addUser(121) };
};

module.exports = { createMotiveApi, ORIGIN };
