'use strict';
// Recorded Frappe Helpdesk API for the tests, written by hand in the shape of
// the Frappe REST API docs (docs.frappe.io/framework, REST API: /api/resource
// with fields, filters, order_by, limit_start, limit_page_length) and the
// Helpdesk doctypes (HD Ticket, HD Agent, HD Team, HD Customer, HD Article);
// NOT captured from a real site. Every ticket in it is made up.
//
// Authorization: token key:secret. Lists answer { data: [...] }; times are
// "YYYY-MM-DD HH:MM:SS.ffffff" in the site's time zone.

const ORIGIN = 'https://support.example.com';
const KEY = 'a1b2c3d4e5f6a7b';
const SECRET = 'recordedSecret99';

const createFrappeHelpdeskApi = () => {
  let calls = 0;
  const t = (name, subject, status, mod) => ({ name, subject, status, priority: 'Medium', ticket_type: 'Unspecified', raised_by: 'lena@example.com', customer: 'Acme GmbH', contact: 'Lena Vogel', agent_group: 'Billing', _assign: '["agent1@example.com"]', via_customer_portal: 1, opening_date: '2026-12-01', first_responded_on: '2026-12-01 11:00:00.000000', resolution_date: null, response_by: '2026-12-01 14:00:00.000000', resolution_by: '2026-12-03 10:00:00.000000', agreement_status: 'First Response Due', feedback_rating: 0, creation: '2026-12-01 10:00:00.000000', modified: mod, doctype: 'HD Ticket' });
  const docs = {
    'HD Ticket': [t(101, 'Invoice shows wrong VAT', 'Open', '2026-12-02 09:00:00.123456'), t(102, 'Cannot log in', 'Replied', '2026-12-04 09:00:00.000000'), t(103, 'Refund request', 'Resolved', '2026-12-06 09:00:00.000000')],
    'HD Agent': [{ name: 'agent1@example.com', agent_name: 'Sam Agent', user: 'agent1@example.com', is_active: 1, creation: '2026-01-01 09:00:00.000000', modified: '2026-01-01 09:00:00.000000' }],
    'HD Team': [{ name: 'Billing', assignment_rule: 'Billing', ignore_restrictions: 0, creation: '2026-01-01 09:00:00.000000', modified: '2026-01-01 09:00:00.000000' }, { name: 'Product Experts', assignment_rule: null, ignore_restrictions: 1, creation: '2026-01-02 09:00:00.000000', modified: '2026-01-02 09:00:00.000000' }],
    'HD Customer': [{ name: 'Acme GmbH', domain: 'example.com', creation: '2026-02-01 09:00:00.000000', modified: '2026-02-01 09:00:00.000000' }],
    'HD Article': [{ name: 'k8f2a91', title: 'How to download an invoice', status: 'Published', category: 'c1', author: 'agent1@example.com', views: 42, published_on: '2026-03-01 09:00:00.000000', creation: '2026-03-01 09:00:00.000000', modified: '2026-03-01 09:00:00.000000' }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `token ${KEY}:${SECRET}`) return { status: 401, json: { exc_type: 'AuthenticationError', exception: 'frappe.exceptions.AuthenticationError', message: 'Invalid API key or secret' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { exc_type: 'RateLimitExceededError' } };
    if (req.path === '/api/method/frappe.auth.get_logged_user') return { json: { message: 'agent1@example.com' } };
    const m = decodeURIComponent(req.path).match(/^\/api\/resource\/(.+)$/);
    if (!m || !docs[m[1]]) return { status: 404, json: { exc_type: 'DoesNotExistError' } };
    let all = docs[m[1]].slice();
    const f = req.query.get('filters');
    if (f) { const [[field, op, value]] = JSON.parse(f); const ms = (v) => Date.parse(`${String(v).replace(' ', 'T').slice(0, 23)}Z`); if (op === '>') all = all.filter((r) => ms(r[field]) > ms(value)); }
    if (req.query.get('order_by') === 'modified asc') all.sort((a, b) => (a.modified < b.modified ? -1 : 1));
    const start = Number(req.query.get('limit_start') || 0);
    const len = Number(req.query.get('limit_page_length') || 20);
    return { json: { data: all.slice(start, start + len) } };
  };
  const advance = () => {
    docs['HD Ticket'][0] = { ...docs['HD Ticket'][0], status: 'Resolved', resolution_date: '2026-12-20 09:00:00.000000', modified: '2026-12-20 09:00:00.000000' };
  };
  return { handler, key: KEY, secret: SECRET, advance };
};

module.exports = { createFrappeHelpdeskApi, ORIGIN };
