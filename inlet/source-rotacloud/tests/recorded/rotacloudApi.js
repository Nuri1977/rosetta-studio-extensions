'use strict';
// Recorded RotaCloud API (v1) for the tests, written by hand in the shape of
// RotaCloud's API documentation (api.rotacloud.com); NOT captured from a real
// account. Every name in it is made up.
//
// Bearer API key on api.rotacloud.com/v1. Lists take limit and offset and
// answer a bare list; shifts, attendance and leave take start and end (Unix
// seconds). Times are Unix seconds. Errors are { error }; one 429 on the way.

const ORIGIN = 'https://api.rotacloud.com';
const KEY = 'rotacloud_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const D = 24 * H;
const unix = (t) => Math.floor(t / 1000);

const createRotaCloudApi = () => {
  let calls = 0;
  const shift = (k) => ({ id: k, deleted: false, published: true, open: k % 7 === 0, start: unix(T0 + Math.floor(k / 3) * D + 9 * H), end: unix(T0 + Math.floor(k / 3) * D + 17 * H), minutes_break: 30, user: k % 7 ? 1 + (k % 3) : null, location: 1, role: 1, notes: '', claimed: false, created_at: unix(T0 - D), published_at: unix(T0 - D) });
  const shifts = [];
  for (let k = 0; k < 150; k += 1) shifts.push(shift(k));
  const att = (k) => ({ id: k, deleted: false, approved: k % 2 === 0, user: 1 + (k % 3), location: 1, role: 1, shift: k, in_time: unix(T0 + k * D + 9 * H), out_time: unix(T0 + k * D + 17 * H), minutes_break: 30, hours: 7.5, created_at: unix(T0 + k * D + 17 * H) });
  const attendance = [];
  for (let k = 0; k < 30; k += 1) attendance.push(att(k));
  const leave = [{ id: 1, deleted: false, type: 1, user: 2, status: 'approved', start_date: '2026-02-02', end_date: '2026-02-04', start_am_pm: 'am', end_am_pm: 'pm', hours: 22.5, requested_at: unix(T0) }];
  const users = [1, 2, 3].map((k) => ({ id: k, deleted: false, first_name: 'Kim', last_name: `${k}`, preferred_name: null, email: `kim${k}@co.example`, level: k === 1 ? 'admin' : 'employee', locations: [1], roles: [1], default_role: 1, start_date: '2025-03-01', created_at: unix(T0 - 100 * D) }));
  const flat = { '/v1/users': () => users, '/v1/locations': () => [{ id: 1, deleted: false, name: 'High Street', address: { line_1: '1 High St', city: 'Leeds' }, timezone: 'Europe/London', created_at: unix(T0 - 200 * D) }], '/v1/roles': () => [{ id: 1, deleted: false, name: 'Barista', colour: '#0aa0d2', pay_code: 'BAR' }] };
  const timed = { '/v1/shifts': [shifts, (s) => s.start], '/v1/attendance': [attendance, (a) => a.in_time], '/v1/leave': [leave, (l) => unix(Date.parse(l.start_date))] };
  const page = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 25), 100);
    const offset = Number(q.get('offset') || 0);
    return { headers: { 'x-total-count': String(rows.length) }, json: rows.slice(offset, offset + limit) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (flat[req.path]) return page(flat[req.path](), req.query);
    const t = timed[req.path];
    if (!t) return { status: 404, json: { error: 'Not found' } };
    const start = Number(req.query.get('start'));
    const end = Number(req.query.get('end'));
    if (!start || !end) return { status: 400, json: { error: 'start and end are required' } };
    return page(t[0].filter((x) => t[1](x) >= start && t[1](x) < end), req.query);
  };
  const advance = () => {
    attendance.push(att(40));
    users[1].last_name = 'Renamed';
  };
  return { key: KEY, handler, advance };
};

module.exports = { createRotaCloudApi, ORIGIN };
