'use strict';
// Recorded Freshcaller answers for the tests, written by hand in the shape of
// Freshcaller's API documentation (developers.freshcaller.com/api); NOT
// captured from a real account. Every name in it is made up.
//
// The key goes in the X-Api-Auth header. Lists answer { <name>: [...], meta:
// { total_pages, current, total_count } } and page with page and per_page;
// calls take by_time[from] and by_time[to] (ISO, both kept). Errors are
// { message }; one 429 on the way.

const ORIGIN = 'https://acme.freshcaller.com';
const KEY = 'freshcaller_recorded_key';
const T0 = Date.UTC(2026, 9, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createFreshcallerApi = () => {
  let calls = 0;
  const users = [];
  for (let k = 1; k <= 12; k += 1) users.push({ id: k, name: `Agent ${k}`, email: `agent${k}@co.example`, phone: null, status: 1, preference: 1, mobile_app_preference: 0, role: k === 1 ? 'Account Admin' : 'Agent', confirmed: true, deleted: false, language: 'en', time_zone: 'Europe/Skopje', last_call_time: iso(T0), last_seen_time: iso(T0), teams: [{ id: 1, name: 'Support' }] });
  const teams = [{ id: 1, name: 'Support', description: 'Front line', omni_channel: false, users: [{ id: 1 }, { id: 2 }] }, { id: 2, name: 'Sales', description: null, omni_channel: true, users: [] }];
  const call = (k) => ({ id: 7000 + k, direction: k % 2 ? 'incoming' : 'outgoing', parent_call_id: null, root_call_id: 7000 + k, phone_number_id: 3, phone_number: '+15550100', assigned_agent_id: 1 + (k % 12), assigned_agent_name: `Agent ${1 + (k % 12)}`, assigned_team_id: 1, assigned_team_name: 'Support', assigned_call_queue_id: 4, assigned_call_queue_name: 'Main', assigned_ivr_id: null, assigned_ivr_name: null, call_notes: k % 5 ? null : 'Called back', bill_duration: 60 + k, bill_duration_unit: 'seconds', participants: [{ id: k, participant_type: 'Customer', caller_number: '+15550199' }], recording: k % 3 ? null : { id: k, url: `https://acme.freshcaller.com/recordings/${k}` }, life_cycle: [], created_time: iso(T0 + k * H), updated_time: iso(T0 + k * H + 600000) });
  const callRows = [];
  for (let k = 1; k <= 230; k += 1) callRows.push(call(k));
  const page = (name, rows, q) => {
    const per = Number(q.get('per_page') || 10);
    const n = Number(q.get('page') || 1);
    return { json: { [name]: rows.slice((n - 1) * per, n * per), meta: { total_pages: Math.max(1, Math.ceil(rows.length / per)), current: n, total_count: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers['x-api-auth'] !== KEY) return { status: 401, json: { message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/api/v1/users') return page('users', users, req.query);
    if (req.path === '/api/v1/teams') return page('teams', teams, req.query);
    if (req.path === '/api/v1/calls') {
      const from = Date.parse(req.query.get('by_time[from]'));
      const to = Date.parse(req.query.get('by_time[to]'));
      if (Number.isNaN(from) || Number.isNaN(to)) return { status: 400, json: { message: 'by_time is invalid' } };
      return page('calls', callRows.filter((c) => Date.parse(c.created_time) >= from && Date.parse(c.created_time) <= to), req.query);
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => {
    callRows.push(call(300));
    users[1].name = 'Renamed';
  };
  return { key: KEY, handler, advance };
};

module.exports = { createFreshcallerApi, ORIGIN };
