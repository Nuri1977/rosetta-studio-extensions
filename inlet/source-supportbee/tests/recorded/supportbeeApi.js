'use strict';
// Recorded SupportBee API for the tests, written by hand in the shape of
// SupportBee's API documentation (developers.supportbee.com); NOT captured
// from a real account. Every name in it is made up.
//
// The token goes in the auth_token query parameter, on <company>.supportbee.com.
// /tickets answers { total, current_page, per_page, total_pages, tickets } and
// takes page, per_page (at most 100) and archived (true, false or any; false
// when left out). Users, teams and labels answer { users }, { teams }, { labels }.

const ORIGIN = 'https://acme.supportbee.com';
const TOKEN = 'supportbee_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createSupportBeeApi = () => {
  let calls = 0;
  const tickets = [];
  const add = (k) => tickets.push({ id: 5000 + k, subject: `Question ${k}`, summary: `Hello ${k}`, replies_count: k % 3, comments_count: k % 2, starred: k === 7, unanswered: k % 3 === 0, archived: k % 4 === 0, spam: false, trash: false, created_at: iso(T0 + k * 60000), last_activity_at: iso(T0 + k * 120000), requester: { id: 900 + k, email: `customer${k}@example.com`, name: `Customer ${k}` }, cc: [], labels: k % 5 ? [] : [{ id: 2, name: 'billing' }], source: { email: 'support@acme.example' }, current_user_assignee: k % 2 ? { user: { id: 11, name: 'Ada Lee' } } : null, current_team_assignee: { team: { id: 21, name: 'Tier 1' } } });
  for (let k = 0; k < 245; k += 1) add(k);
  const users = [{ id: 11, email: 'ada@acme.example', name: 'Ada Lee', role: 'admin', agent: true, two_factor_authentication_enabled: true }, { id: 12, email: 'bo@acme.example', name: 'Bo Ray', role: 'agent', agent: true, two_factor_authentication_enabled: false }];
  const handler = (req) => {
    if (req.query.get('auth_token') !== TOKEN) return { status: 401, json: { error: 'Invalid auth token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/users') return { json: { users } };
    if (req.path === '/teams') return { json: { teams: [{ id: 21, name: 'Tier 1', description: 'First line', users: [{ id: 11 }, { id: 12 }] }] } };
    if (req.path === '/labels') return { json: { labels: [{ id: 1, name: 'feature', label: 'feature', ticket_count: 3 }, { id: 2, name: 'billing', label: 'billing', ticket_count: 49 }] } };
    if (req.path !== '/tickets') return { status: 404, json: { error: 'Not found' } };
    const archived = req.query.get('archived') || 'false';
    const all = tickets.filter((t) => archived === 'any' || String(t.archived) === archived);
    const per = Math.min(Number(req.query.get('per_page') || 15), 100);
    const page = Number(req.query.get('page') || 1);
    return { json: { total: all.length, current_page: page, per_page: per, total_pages: Math.ceil(all.length / per), tickets: all.slice((page - 1) * per, page * per) } };
  };
  return { token: TOKEN, handler, advance: () => { add(245); tickets[3].subject = 'Question 3, renamed'; } };
};

module.exports = { createSupportBeeApi, ORIGIN };
