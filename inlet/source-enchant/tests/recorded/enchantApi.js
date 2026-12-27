'use strict';
// Recorded Enchant API for the tests, written by hand in the shape of
// Enchant's API documentation (dev.enchant.com); NOT captured from a real
// account. Every name in it is made up.
//
// A bearer token on <site>.enchant.com/api/v1. Lists answer a plain array and
// take page and per_page (at most 100). /tickets also takes sort=updated_at and
// since_updated_at (changed at or after it).

const ORIGIN = 'https://acme.enchant.com';
const TOKEN = 'enchant_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createEnchantApi = () => {
  let calls = 0;
  const tickets = [];
  const add = (k, t) => tickets.push({ id: `tk${1000 + k}`, number: 1000 + k, state: k % 3 ? 'closed' : 'open', subject: `Question ${k}`, type: 'email', summary: `Hello ${k}`, inbox_id: 'ib1', user_id: k % 2 ? 'us1' : null, customer_id: `cu${k % 50}`, label_ids: k % 6 ? [] : ['lb1'], reply_to: `c${k}@example.com`, spam: false, trash: false, created_at: iso(T0 + k * 60000), updated_at: iso(t ?? T0 + k * 60000) });
  for (let k = 0; k < 230; k += 1) add(k);
  const customers = Array.from({ length: 50 }, (_, k) => ({ id: `cu${k}`, first_name: 'Customer', last_name: `${k}`, summary: null, contacts: [{ type: 'email', value: `c${k}@example.com` }], created_at: iso(T0), updated_at: iso(T0) }));
  const users = [{ id: 'us1', first_name: 'Ada', last_name: 'Lee', email: 'ada@acme.example', created_at: iso(T0), updated_at: iso(T0) }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limit exceeded' } };
    const per = Math.min(Number(req.query.get('per_page') || 30), 100);
    const page = Number(req.query.get('page') || 1);
    const list = (all) => ({ json: all.slice((page - 1) * per, page * per) });
    if (req.path === '/api/v1/inboxes') return { json: [{ id: 'ib1', name: 'Support', email: 'help@acme.example', created_at: iso(T0), updated_at: iso(T0) }] };
    if (req.path === '/api/v1/labels') return { json: [{ id: 'lb1', name: 'VIP', color: 'red' }, { id: 'lb2', name: 'Bug', color: 'blue' }] };
    if (req.path === '/api/v1/users') return list(users);
    if (req.path === '/api/v1/customers') return list(customers);
    if (req.path !== '/api/v1/tickets') return { status: 404, json: { message: 'Not found' } };
    const since = req.query.get('since_updated_at');
    const all = tickets.filter((t) => !since || t.updated_at >= new Date(since).toISOString()).sort((a, b) => a.updated_at.localeCompare(b.updated_at));
    return list(all);
  };
  return { token: TOKEN, handler, advance: () => { add(230, T0 + 300 * 60000); tickets[3].subject = 'Question 3, renamed'; tickets[3].updated_at = iso(T0 + 301 * 60000); } };
};

module.exports = { createEnchantApi, ORIGIN };
