'use strict';
// Recorded Tick API v2 for the tests, written by hand in the shape of Tick's
// API documentation (github.com/tick/tick-api); NOT captured from a real
// subscription. Every name and address in it is made up.
//
// Authorization: Token token=…, and a User-Agent with an email. Lists are
// plain arrays of up to 100, paged with page=N until an empty array.

const ORIGIN = 'https://www.tickspot.com';
const TOKEN = 'tick_recorded';
const HOUR = 3600 * 1000;

const createTickApi = () => {
  let calls = 0;
  const T0 = Date.now() - 40 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('Z', '-00:00').replace('-00:00', '+00:00');
  const clients = [{ id: 12, name: 'Harbor', archive: false, updated_at: iso(T0) }, { id: 3, name: 'Lake', archive: true, updated_at: iso(T0) }];
  const project = (id, closed) => ({ id, external_id: null, name: `Project ${id}`, budget: 150.0, date_closed: closed ? '2026-10-01' : null, notifications: false, billable: true, recurring: false, client_id: 12, owner_id: 4, url: `${ORIGIN}/12345/api/v2/projects/${id}.json`, created_at: iso(T0), updated_at: iso(T0 + HOUR) });
  const projects = { open: Array.from({ length: 102 }, (_, k) => project(k + 1, false)), closed: [project(900, true)] };
  const task = (id, closed) => ({ id: String(id), external_id: '861', name: `Task ${id}`, budget: 14.0, position: 1, project_id: 1, date_closed: closed ? '2026-10-02' : null, billable: true, url: '', created_at: iso(T0), updated_at: iso(T0) });
  const tasks = { open: [task(24), task(25)], closed: [task(26, true)] };
  const users = [{ id: 4, first_name: 'Lee', last_name: 'Park', email: 'lee@example.test', timezone: 'Hawaii', billable_rate: null, updated_at: iso(T0) }];
  const entry = (id, k) => ({ id: String(id), date: '2026-11-17', hours: 2.88, notes: `Work ${id}`, task_id: 24, user_id: 4, url: '', created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + k * HOUR) });
  const entries = Array.from({ length: 150 }, (_, k) => entry(k + 1, k + 1));
  const page = (all, req) => { const p = Number(req.query.get('page') || 1); return { json: all.slice((p - 1) * 100, p * 100) }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Token token=${TOKEN}`) return { status: 401, text: 'HTTP Token: Access denied.\n' };
    if (!/\(.+@.+\)/.test(req.headers['user-agent'] || '')) return { status: 400, json: { errors: 'User-Agent with an email is required' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: 'Rate limit' } };
    const p = req.path.replace('/12345/api/v2', '');
    if (p === '/me.json') return { json: { id: 4, first_name: 'Lee', last_name: 'Park', email: 'lee@example.test', company: 'Harbor Studio' } };
    if (p === '/clients/all.json') return page(clients, req);
    if (p === '/projects.json') return page(projects.open, req);
    if (p === '/projects/closed.json') return page(projects.closed, req);
    if (p === '/tasks.json') return page(tasks.open, req);
    if (p === '/tasks/closed.json') return page(tasks.closed, req);
    if (p === '/users.json') return { json: users };
    if (p === '/entries.json') {
      const since = Date.parse(req.query.get('updated_at'));
      if (Number.isNaN(since) && !req.query.get('start_date')) return { status: 400, json: { errors: 'start_date and end_date, or updated_at, are required' } };
      return page(entries.filter((e) => Date.parse(e.updated_at) >= since), req);
    }
    return { status: 404, json: { errors: 'Not found' } };
  };
  const advance = () => { entries[10] = { ...entries[10], hours: 3.5, updated_at: iso(Date.now()) }; entries.push(entry(500, 0)); entries[150].updated_at = iso(Date.now()); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createTickApi, ORIGIN };
