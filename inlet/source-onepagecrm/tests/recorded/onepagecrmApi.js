'use strict';
// Recorded OnePageCRM API v3 for the tests, written by hand in the shape of
// OnePageCRM's API documentation (developer.onepagecrm.com); NOT captured
// from a real account. Every name and address in it is made up.
//
// Basic sign-in with user ID and API key. Answers are
// { status, message, data: { contacts: [{ contact: {...} }], total_count,
// page, max_page, per_page } }, paged with page and per_page; contacts, deals
// and actions take modified_since (unix seconds). Errors are
// { status, message, error_name, error_message }; one 429.

const ORIGIN = 'https://app.onepagecrm.com';
const USER = '5a1b2c3d4e5f60718293a4b5';
const KEY = 'opc_recorded';
const HOUR = 3600 * 1000;

const createOnepagecrmApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace(/\.\d+Z$/, 'Z');
  const contact = (k, t = T0 + k * 60000) => ({ contact: { id: `c${k}`, first_name: 'Ana', last_name: `Test${k}`, job_title: 'Buyer', company_id: 'co1', company_name: 'Example Ltd', status: k % 4 === 0 ? 'Customer' : 'Lead', status_id: k % 4 === 0 ? 's2' : 's1', lead_source_id: 'web', owner_id: USER, starred: k === 1, tags: ['vip'], emails: [{ type: 'work', value: `ana${k}@example.com` }], phones: [], urls: [], custom_fields: [], created_at: iso(t), modified_at: iso(t) }, next_actions: [] });
  const contacts = Array.from({ length: 205 }, (_, k) => contact(k + 1));
  const companies = [{ company: { id: 'co1', name: 'Example Ltd', description: 'Mugs', phone: '+38920000000', url: 'https://example.com', contacts_count: 205, total_pending_amount: 1500, total_won_amount: 3000, created_at: iso(T0), modified_at: iso(T0) } }];
  const deals = [1, 2, 3].map((k) => ({ deal: { id: `d${k}`, name: `Deal ${k}`, contact_id: 'c1', owner_id: USER, pipeline_id: 'p1', stage: 10 * k, status: k === 3 ? 'won' : 'pending', amount: 500, months: 1, total_amount: 500, date: '2026-11-01', expected_close_date: '2026-12-31', close_date: k === 3 ? '2026-12-01' : null, text: 'Mugs', created_at: iso(T0), modified_at: iso(T0) } }));
  const actions = [{ action: { id: 'a1', contact_id: 'c1', assignee_id: USER, text: 'Send quote', status: 'date', done: false, date: '2026-12-30', exact_time: null, done_at: null, created_at: iso(T0), modified_at: iso(T0) } }];
  const users = [{ user: { id: USER, first_name: 'Owner', last_name: 'One', email: 'owner@example.com', company_name: 'Example Ltd', account_rights: ['admin'] } }];
  const list = (key, all, req) => {
    const since = req.query.get('modified_since');
    const rows = since ? all.filter((r) => Object.values(r)[0].modified_at >= iso(Number(since) * 1000)) : all;
    const page = Number(req.query.get('page') || 1);
    const per = Number(req.query.get('per_page') || 10);
    return { json: { status: 0, message: 'OK', timestamp: Math.floor(Date.now() / 1000), data: { [key]: rows.slice((page - 1) * per, page * per), total_count: rows.length, page, max_page: Math.max(1, Math.ceil(rows.length / per)), per_page: per } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${KEY}`).toString('base64')}`) return { status: 401, json: { status: 401, message: 'Unauthorized', error_name: 'invalid_auth_data', error_message: 'Authorization data is invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, message: 'Too Many Requests', error_name: 'too_many_requests', error_message: 'Rate limit reached' } };
    const p = req.path.replace('/api/v3', '');
    if (p === '/bootstrap.json') return { json: { status: 0, message: 'OK', data: { user: users[0] } } };
    const all = { '/contacts.json': ['contacts', contacts], '/companies.json': ['companies', companies], '/deals.json': ['deals', deals], '/actions.json': ['actions', actions], '/users.json': ['users', users] }[p];
    if (all) return list(all[0], all[1], req);
    return { status: 404, json: { status: 404, message: 'Not Found', error_name: 'not_found', error_message: 'Resource not found' } };
  };
  const advance = () => { contacts[0] = { contact: { ...contacts[0].contact, status: 'Customer', modified_at: iso(Date.now()) }, next_actions: [] }; contacts.push(contact(206, Date.now())); };
  return { handler, user: USER, key: KEY, advance };
};

module.exports = { createOnepagecrmApi, ORIGIN };
