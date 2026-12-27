'use strict';
// Recorded When I Work API (v2) for the tests, written by hand in the shape
// of When I Work's API documentation (apidocs.wheniwork.com); NOT captured
// from a real account. Every name in it is made up.
//
// W-Token header on api.wheniwork.com/2. Shifts, times and requests take a
// start and end and answer { shifts: [...] } and so on, unpaged; the other
// lists answer { users: [...] } and so on. Times are RFC 2822 text with an
// offset. Errors are { error, code }; one 429 on the way.

const ORIGIN = 'https://api.wheniwork.com';
const TOKEN = 'wiw_recorded_token';
const rfc = (t) => new Date(t).toUTCString().replace('GMT', '+0000');
const T0 = Date.UTC(2026, 0, 1, 9);
const H = 3600000;
const D = 24 * H;

const createWhenIWorkApi = () => {
  let calls = 0;
  const stamp = { created_at: rfc(T0 - D), updated_at: rfc(T0 - D) };
  const shift = (k) => ({ id: k, account_id: 1, user_id: k % 5 ? 1 + (k % 3) : 0, location_id: 1, position_id: 1, site_id: 0, start_time: rfc(T0 + k * D), end_time: rfc(T0 + k * D + 8 * H), break_time: 0.5, color: 'cccccc', notes: '', published: true, published_date: rfc(T0), is_open: k % 5 === 0, acknowledged: 0, ...stamp });
  const shifts = [];
  for (let k = 0; k < 100; k += 1) shifts.push(shift(k));
  const time = (k) => ({ id: k, account_id: 1, user_id: 1 + (k % 3), creator_id: 1, position_id: 1, location_id: 1, site_id: 0, shift_id: k, start_time: rfc(T0 + k * D), end_time: rfc(T0 + k * D + 8 * H), length: 8, notes: '', is_approved: k % 2 === 0, hourly_rate: 18, ...stamp });
  const times = [];
  for (let k = 0; k < 40; k += 1) times.push(time(k));
  const requests = [{ id: 1, account_id: 1, user_id: 2, creator_id: 2, status: 2, type: 0, hours: 16, start_time: rfc(T0 + 20 * D), end_time: rfc(T0 + 22 * D), canceled_by: 0, ...stamp }];
  const users = [1, 2, 3].map((k) => ({ id: k, account_id: 1, role: k === 1 ? 1 : 3, email: `kim${k}@co.example`, first_name: 'Kim', last_name: `${k}`, employee_code: `E${k}`, activated: true, is_deleted: false, hourly_rate: 18, hours_max: 40, type: 1, positions: [1], locations: [1], notes: '', last_login: rfc(T0), ...stamp }));
  const lists = {
    '/2/locations': () => ({ locations: [{ id: 1, account_id: 1, name: 'Main Street', address: '1 Main St', sort: 0, is_default: true, is_deleted: false, ...stamp }] }),
    '/2/positions': () => ({ positions: [{ id: 1, account_id: 1, name: 'Barista', color: '51a33d', sort: 0, is_deleted: false, ...stamp }] }),
    '/2/sites': () => ({ sites: [] }),
    '/2/users': () => ({ users }),
  };
  const ranged = { '/2/shifts': ['shifts', shifts], '/2/times': ['times', times], '/2/requests': ['requests', requests] };
  const handler = (req) => {
    if (req.headers['w-token'] !== TOKEN) return { status: 401, json: { error: 'Invalid token', code: 1000 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests', code: 429 } };
    if (lists[req.path]) return { json: lists[req.path]() };
    const r = ranged[req.path];
    if (!r) return { status: 404, json: { error: 'Not found', code: 404 } };
    const start = Date.parse(req.query.get('start'));
    const end = Date.parse(req.query.get('end'));
    if (!Number.isFinite(start) || !Number.isFinite(end)) return { status: 400, json: { error: 'start and end are required', code: 400 } };
    return { json: { [r[0]]: r[1].filter((x) => Date.parse(x.start_time) >= start && Date.parse(x.start_time) < end) } };
  };
  const advance = () => {
    times.push(time(50));
    shifts.push(shift(100));
    users[1].last_name = 'Renamed';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createWhenIWorkApi, ORIGIN };
