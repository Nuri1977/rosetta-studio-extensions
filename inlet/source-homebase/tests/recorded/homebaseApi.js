'use strict';
// Recorded Homebase answers for the tests, written by hand in the shape of
// Homebase's public API documentation (app.joinhomebase.com/api/public/docs);
// NOT captured from a real account. Every name in it is made up.
//
// Bearer API key, with Accept: application/vnd.homebase-v1+json. Lists are
// bare lists and page with page and per_page; employees, shifts and timecards
// sit under a location's uuid, and shifts and timecards take start_date and
// end_date (both kept). Errors are { error }; one 429 on the way.

const ORIGIN = 'https://app.joinhomebase.com';
const TOKEN = 'homebase_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const D = 24 * H;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');
const LOCS = ['loc-aaaa-1', 'loc-bbbb-2'];

const createHomebaseApi = () => {
  let calls = 0;
  const locations = LOCS.map((uuid, i) => ({ uuid, name: `Cafe ${i + 1}`, address_1: `${i + 1} Main St`, address_2: null, city: 'Austin', state: 'TX', zip: '78701', time_zone: 'America/Chicago', phone: '555-0100', created_at: iso(T0 - 400 * D), updated_at: iso(T0 - 400 * D) }));
  const employees = { [LOCS[0]]: [], [LOCS[1]]: [] };
  for (let k = 1; k <= 150; k += 1) employees[LOCS[0]].push({ id: k, first_name: `Sam ${k}`, last_name: 'Lee', email: `sam${k}@co.example`, phone: null, job: { level: k === 1 ? 'Manager' : 'Employee', default_role: 'Barista', pin: '1234', payroll_id: `P${k}`, wage_rate: 15.5, wage_type: 'Hourly', roles: ['Barista'] }, created_at: iso(T0 - 30 * D), updated_at: iso(T0) });
  employees[LOCS[1]] = employees[LOCS[0]].slice(0, 5);
  const shift = (k, loc) => ({ id: k, timecard_id: k % 3 ? 900 + k : null, user_id: 1 + (k % 5), job_id: 1 + (k % 5), first_name: 'Sam', last_name: 'Lee', role: 'Barista', department: 'Front', open: false, published: true, scheduled: true, wage_rate: 15.5, start_at: iso(T0 + (k % 40) * D + 7 * H), end_at: iso(T0 + (k % 40) * D + 15 * H), labor: { scheduled_hours: 8, scheduled_costs: 124 }, created_at: iso(T0 - D), updated_at: iso(T0 - D), loc });
  const shifts = [];
  for (let k = 1; k <= 60; k += 1) shifts.push(shift(k, LOCS[k % 2]));
  const timecards = [1, 2, 3, 4].map((k) => ({ id: 900 + k, user_id: k, job_id: k, payroll_id: `P${k}`, first_name: 'Sam', last_name: 'Lee', role: 'Barista', department: 'Front', clock_in: iso(T0 + k * D + 7 * H), clock_out: iso(T0 + k * D + 15 * H), approved: k < 3, timebreaks: [{ id: k, start_at: iso(T0 + k * D + 11 * H), end_at: iso(T0 + k * D + 11.5 * H), paid: false }], labor: { regular_hours: 7.5 }, created_at: iso(T0 + k * D), updated_at: iso(T0 + k * D), loc: LOCS[0] }));
  const page = (rows, q) => {
    const per = Number(q.get('per_page') || 25);
    const n = Number(q.get('page') || 1);
    return { json: rows.slice((n - 1) * per, n * per).map(({ loc, ...r }) => r) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'Invalid API key' } };
    if (req.headers.accept !== 'application/vnd.homebase-v1+json') return { status: 406, json: { error: 'Missing API version' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/api/public/locations') return { json: locations };
    const m = req.path.match(/^\/api\/public\/locations\/([\w-]+)\/(employees|shifts|timecards)$/);
    if (!m || !LOCS.includes(m[1])) return { status: 404, json: { error: 'Not found' } };
    if (m[2] === 'employees') return page(employees[m[1]], req.query);
    const from = req.query.get('start_date');
    const to = req.query.get('end_date');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(to || '')) return { status: 422, json: { error: 'start_date and end_date are required' } };
    const rows = (m[2] === 'shifts' ? shifts : timecards).filter((r) => r.loc === m[1] && (r.start_at || r.clock_in).slice(0, 10) >= from && (r.start_at || r.clock_in).slice(0, 10) <= to);
    return page(rows, req.query);
  };
  const advance = () => {
    shifts.push(shift(61, LOCS[1]));
    employees[LOCS[0]][1].last_name = 'Renamed';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createHomebaseApi, ORIGIN };
