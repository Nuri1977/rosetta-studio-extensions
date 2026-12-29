'use strict';
// Recorded Tanda API (v2) for the tests, written by hand in the shape of
// Tanda's API documentation (my.tanda.co/api/v2/documentation); NOT captured
// from a real organisation. Every name in it is made up.
//
// Bearer token on my.tanda.co/api/v2. Shifts, schedules and leave take from
// and to (YYYY-MM-DD, both kept) and answer a bare list; the other lists are
// bare lists too. Times are Unix seconds. Errors are { error }; one 429 on
// the way.

const ORIGIN = 'https://my.tanda.co';
const TOKEN = 'tanda_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const D = 24 * H;
const day = (t) => new Date(t).toISOString().slice(0, 10);
const unix = (t) => Math.floor(t / 1000);

const createTandaApi = () => {
  let calls = 0;
  const shift = (k) => ({ id: k, timesheet_id: 10 + (k % 3), user_id: 1 + (k % 3), date: day(T0 + k * D), start: unix(T0 + k * D + 9 * H), finish: unix(T0 + k * D + 17 * H), break_start: null, break_finish: null, breaks: [{ id: k, start: unix(T0 + k * D + 12 * H), finish: unix(T0 + k * D + 12.5 * H), length: 30 }], department_id: 1, sub_cost_centre: null, tag: null, status: k % 4 ? 'APPROVED' : 'PENDING', leave_request_id: null, approved_by: 1, approved_at: unix(T0 + k * D + 18 * H), updated_at: unix(T0 + k * D + 18 * H) });
  const shifts = [];
  for (let k = 0; k < 60; k += 1) shifts.push(shift(k));
  const schedules = [];
  for (let k = 0; k < 30; k += 1) schedules.push({ id: 500 + k, roster_id: 7, user_id: k % 6 ? 1 + (k % 3) : null, start: unix(T0 + k * D + 9 * H), finish: unix(T0 + k * D + 17 * H), breaks: [], department_id: 1, automatic_break_length: 30, time_zone: 'Australia/Brisbane', created_at: unix(T0 - D), updated_at: unix(T0 - D) });
  const leave = [{ id: 1, user_id: 2, department_id: 1, leave_type: 'Annual Leave', start: '2026-02-02', finish: '2026-02-04', hours: 22.8, status: 'approved', reason: 'Trip', created_at: unix(T0), updated_at: unix(T0) }];
  const users = [1, 2, 3].map((k) => ({ id: k, name: `Kim ${k}`, employee_id: `E${k}`, active: true, email: `kim${k}@co.example`, time_zone: 'Australia/Brisbane', department_ids: [1], preferred_hours: 38, employment_start_date: '2025-03-01', created_at: unix(T0 - 100 * D), updated_at: unix(T0 - 100 * D) }));
  const lists = {
    '/api/v2/users': () => users,
    '/api/v2/locations': () => [{ id: 1, name: 'Brisbane CBD', short_name: 'BNE', address: '1 Queen St', latitude: -27.47, longitude: 153.02, time_zone: 'Australia/Brisbane', created_at: unix(T0 - 200 * D), updated_at: unix(T0 - 200 * D) }],
    '/api/v2/departments': () => [{ id: 1, location_id: 1, name: 'Front of house', export_name: 'FOH', colour: '#ef4c6e', staff: [1, 2, 3], managers: [1] }],
  };
  const dated = { '/api/v2/shifts': [shifts, (s) => s.date], '/api/v2/schedules': [schedules, (s) => day(s.start * 1000)], '/api/v2/leave': [leave, (l) => l.start] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'Invalid access token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/api/v2/users/me') return { json: { id: 1, name: 'Kim 1', email: 'kim1@co.example', organisation: 'Acme Cafes' } };
    if (lists[req.path]) return { json: lists[req.path]() };
    const d = dated[req.path];
    if (!d) return { status: 404, json: { error: 'Not found' } };
    const from = req.query.get('from');
    const to = req.query.get('to');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(to || '')) return { status: 400, json: { error: 'from and to are required' } };
    return { json: d[0].filter((x) => d[1](x) >= from && d[1](x) <= to) };
  };
  const advance = () => {
    shifts.push(shift(70));
    users[1].name = 'Kim Renamed';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createTandaApi, ORIGIN };
