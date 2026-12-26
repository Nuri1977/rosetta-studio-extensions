'use strict';
// Recorded Harvest Forecast API for the tests, written by hand in the shape of
// the Forecast API that Harvest's own client libraries use
// (api.forecastapp.com); NOT captured from a real account. Every name and
// address in it is made up.
//
// Bearer token with a Forecast-Account-ID header. Lists are wrapped
// ({ projects: [...] }); assignments need start_date and end_date. To keep the
// counts steady, this recording gives each assignment to the window its
// start falls in. One 429.

const ORIGIN = 'https://api.forecastapp.com';
const TOKEN = 'forecast-recorded-token';
const ACCOUNT = '987654';
const DAY = 24 * 3600 * 1000;

const createForecastApi = () => {
  let calls = 0;
  const T0 = Date.now();
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  const upd = { updated_at: iso(T0 - DAY), updated_by_id: 1 };
  const projects = [1, 2, 3].map((k) => ({ id: k, name: `Project ${k}`, code: `P${k}`, color: 'blue', notes: null, start_date: day(T0 - 100 * DAY), end_date: k === 3 ? null : day(T0 + 100 * DAY), harvest_id: 500 + k, archived: k === 3, client_id: k === 1 ? 10 : 11, tags: [], ...upd }));
  const people = [1, 2].map((k) => ({ id: k, first_name: `Person`, last_name: `${k}`, email: `p${k}@example.com`, login: 'enabled', admin: k === 1, archived: false, subscribed: true, avatar_url: '', roles: ['Design'], updated_at: iso(T0 - DAY), updated_by_id: 1, harvest_user_id: 700 + k, weekly_capacity: 144000, working_days: { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true, saturday: false, sunday: false }, color_blind: false }));
  const clients = [{ id: 10, name: 'Acme', harvest_id: 1, archived: false, ...upd }, { id: 11, name: 'Globex', harvest_id: 2, archived: false, ...upd }];
  const milestones = [{ id: 20, name: 'Launch', date: day(T0 + 30 * DAY), project_id: 1, ...upd }];
  const placeholders = [{ id: 30, name: 'Future hire', archived: false, roles: ['Developer'], ...upd }];
  const assignment = (k, offsetDays) => ({ id: 1000 + k, start_date: day(T0 + offsetDays * DAY), end_date: day(T0 + (offsetDays + 4) * DAY), allocation: 14400, notes: null, updated_at: iso(T0 - DAY), updated_by_id: 1, project_id: 1 + (k % 3), person_id: k % 4 === 3 ? null : 1 + (k % 2), placeholder_id: k % 4 === 3 ? 30 : null, repeated_assignment_set_id: null, active_on_days_off: false });
  const assignments = Array.from({ length: 40 }, (_, k) => assignment(k, -300 + k * 15));
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}` || req.headers['forecast-account-id'] !== ACCOUNT) return { status: 401, json: { reason: 'non-existent token or account' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { reason: 'rate limited' } };
    if (req.path === '/whoami') return { json: { current_user: { id: 1, email: 'p1@example.com', account_ids: [Number(ACCOUNT)] } } };
    const lists = { projects, people, clients, milestones, placeholders };
    const name = req.path.slice(1);
    if (lists[name]) return { json: { [name]: lists[name] } };
    if (name === 'assignments') {
      const from = req.query.get('start_date');
      const to = req.query.get('end_date');
      if (!from || !to) return { status: 400, json: { reason: 'start_date and end_date are required' } };
      return { json: { assignments: assignments.filter((a) => a.start_date >= from && a.start_date < to) } };
    }
    return { status: 404, json: { reason: 'not found' } };
  };
  return { handler, token: TOKEN, account: ACCOUNT, advance: () => assignments.push(assignment(99, 10)) };
};

module.exports = { createForecastApi, ORIGIN };
