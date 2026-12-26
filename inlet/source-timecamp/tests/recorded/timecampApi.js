'use strict';
// Recorded TimeCamp REST API for the tests, written by hand in the shape of
// TimeCamp's API reference (developer.timecamp.com); NOT captured from a real
// account. Every name in it is made up.
//
// Bearer API token on https://app.timecamp.com/third_party/api. /entries takes
// from and to (days, both included) and answers a list; /tasks answers one
// object keyed by task ID; /users answers a list. Errors are { message }; one
// 429.

const ORIGIN = 'https://app.timecamp.com';
const KEY = 'timecamp_recorded_token';
const DAY = 24 * 3600000;
const day = (t) => new Date(t).toISOString().slice(0, 10);

const createTimeCampApi = () => {
  let calls = 0;
  const today = Date.parse(`${day(Date.now())}T00:00:00Z`);
  const entries = [];
  const addEntry = (k, d) => entries.push({ id: 5000 + k, duration: '3600', user_id: '7', user_name: 'Ana', task_id: '12', last_modify: '2026-12-01 10:00:00', date: day(d), start_time: '09:00:00', end_time: '10:00:00', name: 'Website', description: `Work ${k}`, billable: k % 2 ? 1 : 0, tags: k % 4 ? [] : [{ tagName: 'design' }], invoiceId: '0' });
  // One entry a day for the last 100 days, the newest 10 days ago.
  for (let k = 0; k < 100; k += 1) addEntry(k, today - (109 - k) * DAY);
  const tasks = { 11: { task_id: '11', parent_id: '0', name: 'Client A', level: '1', archived: '0', billable: '1', budgeted: '0', budget_unit: 'hours', color: '#ff0000', keywords: '', tags: [], users: { 7: { user_id: '7' } }, add_date: '2026-01-01 10:00:00', modify_time: '2026-01-01 10:00:00' }, 12: { task_id: '12', parent_id: '11', name: 'Website', level: '2', archived: '0', billable: '1', budgeted: '40', budget_unit: 'hours', color: '#00ff00', keywords: 'web', tags: [], users: {}, add_date: '2026-01-02 10:00:00', modify_time: '2026-01-02 10:00:00' } };
  const users = [{ user_id: '7', email: 'ana@acme.example', display_name: 'Ana', group_id: '3', login_count: '12', login_time: '2026-12-01 09:00:00', synch_time: '2026-12-01 09:00:00' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'You are not logged in' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/third_party/api/user') return { json: users[0] };
    if (req.path === '/third_party/api/users') return { json: users };
    if (req.path === '/third_party/api/tasks') return { json: tasks };
    if (req.path === '/third_party/api/entries') {
      const from = req.query.get('from');
      const to = req.query.get('to');
      if (!from || !to) return { status: 400, json: { message: 'from and to are required' } };
      return { json: entries.filter((e) => e.date >= from && e.date <= to) };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  // A new entry two days ago.
  return { key: KEY, handler, advance: () => addEntry(100, today - 2 * DAY) };
};

module.exports = { createTimeCampApi, ORIGIN };
