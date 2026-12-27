'use strict';
// Recorded Pipeliner CRM answers for the tests, written by hand in the shape
// of Pipeliner's REST API documentation (developers.pipelinersales.com); NOT
// captured from a real space. Every name in it is made up.
//
// Basic sign-in with an API key's username and password on
// <service>/api/v100/rest/spaces/<space>/entities/<Entity>. Lists answer
// { success, data, page_info: { end_cursor, has_next_page }, total_count }
// and page with first and after; filter[modified] with filter-op[modified]=gte
// keeps later records. Fields are snake_case. One 429 on the way.

const ORIGIN = 'https://eu-central.api.pipelinersales.com';
const PREFIX = '/api/v100/rest/spaces/acme_space/entities/';
const AUTH = `Basic ${Buffer.from('api_user:api_pass').toString('base64')}`;
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('Z', '+00:00');
const id = (p, k) => `${p}${String(k).padStart(7, '0')}-0000-4000-8000-000000000000`;
const base = (k, t) => ({ is_delete: false, created: iso(T0), modified: iso(t ?? T0 + k * H) });

const createPipelinerApi = () => {
  let calls = 0;
  const opp = (k, t) => ({ id: id('o', k), name: `Deal ${k}`, value: { base_value: 1000 * k, currency_id: 'EUR', value_foreign: 1000 * k }, step_id: id('s', 1 + (k % 3)), primary_account_id: id('a', 1 + (k % 4)), owner_id: id('u', 1), closing_date: '2026-03-31', is_archived: false, ...base(k, t) });
  const opps = [];
  for (let k = 1; k <= 230; k += 1) opps.push(opp(k));
  const tables = {
    Accounts: [[1, 2, 3, 4].map((k) => ({ id: id('a', k), name: `Account ${k}`, email1: `a${k}@co.example`, phone1: '123', address: 'Main 1', city: 'Vienna', country: 'Austria', account_type_id: null, owner_id: id('u', 1), ...base(k) })), true],
    Contacts: [[1, 2, 3, 4, 5].map((k) => ({ id: id('c', k), first_name: 'Eva', last_name: `C${k}`, email1: `c${k}@co.example`, phone1: '456', position: 'CEO', primary_account_id: id('a', 1), owner_id: id('u', 1), ...base(k) })), true],
    Opportunities: [opps, true],
    Leads: [[1, 2].map((k) => ({ id: id('l', k), name: `Lead ${k}`, primary_account_id: null, primary_contact_id: id('c', k), owner_id: id('u', 2), is_archived: false, ...base(k) })), true],
    Tasks: [[1, 2, 3].map((k) => ({ id: id('t', k), subject: `Call ${k}`, status: 0, priority: 1, due_date: '2026-01-20', activity_type_id: null, owner_id: id('u', 1), ...base(k) })), true],
    Pipelines: [[{ id: id('p', 1), name: 'Sales', ...base(1) }], false],
    Steps: [[1, 2, 3].map((k) => ({ id: id('s', k), name: `Step ${k}`, pipeline_id: id('p', 1), percent: 25 * k, sort_order: k, ...base(k) })), false],
    Clients: [[1, 2].map((k) => ({ id: id('u', k), email: `u${k}@co.example`, first_name: 'Max', last_name: `U${k}`, ...base(k) })), false],
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { success: false, message: 'Invalid credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { success: false, message: 'Too many requests' } };
    const t = req.path.startsWith(PREFIX) && tables[req.path.slice(PREFIX.length)];
    if (!t) return { status: 404, json: { success: false, message: 'Not found' } };
    let rows = t[0];
    const since = req.query.get('filter[modified]');
    if (t[1] && (!since || req.query.get('filter-op[modified]') !== 'gte')) return { status: 400, json: { success: false, message: 'test expects a modified filter' } };
    if (since) rows = rows.filter((r) => Date.parse(r.modified) >= Date.parse(since)).sort((a, b) => Date.parse(a.modified) - Date.parse(b.modified));
    const first = Number(req.query.get('first') || 30);
    const after = req.query.get('after');
    const start = after ? Number(Buffer.from(after, 'base64').toString()) : 0;
    const page = rows.slice(start, start + first);
    const more = start + first < rows.length;
    return { json: { success: true, data: page, page_info: { start_cursor: Buffer.from(String(start)).toString('base64'), end_cursor: Buffer.from(String(start + page.length)).toString('base64'), has_next_page: more, has_previous_page: start > 0 }, total_count: rows.length } };
  };
  const advance = () => {
    opps[9] = { ...opp(10, T0 + 900 * H), name: 'Deal 10 renamed' };
    opps.push(opp(231, T0 + 901 * H));
  };
  return { handler, advance };
};

module.exports = { createPipelinerApi, ORIGIN };
