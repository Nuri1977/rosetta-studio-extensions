'use strict';
// Recorded Frappe REST API of a Frappe CRM site for the tests, written by hand
// in the shape of Frappe's REST API documentation (docs.frappe.io) and Frappe
// CRM's doctypes; NOT captured from a real site. Every name in it is made up.
//
// "Authorization: token <key>:<secret>". /api/resource/<doctype> takes fields,
// limit_start, limit_page_length, order_by and filters (JSON), and answers
// { data }. Times are site-local text. Errors carry exc_type; one 429.

const ORIGIN = 'https://crm.example.com';
const KEY = 'frappe_key';
const SECRET = 'frappe_secret';
const ts = (t) => new Date(t).toISOString().slice(0, 23).replace('T', ' ') + '000';

const createFrappeCrmApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const leads = [];
  const add = (k, t) => leads.push({ name: `CRM-LEAD-2026-${String(k + 1).padStart(5, '0')}`, lead_name: `Lead ${k}`, first_name: `Lead`, last_name: `${k}`, email: `l${k}@acme.example`, mobile_no: null, organization: k % 2 ? 'Acme' : null, status: k % 3 ? 'New' : 'Contacted', source: 'Website', lead_owner: 'ana@acme.example', industry: 'Software', territory: 'Europe', annual_revenue: 0, converted: 0, owner: 'ana@acme.example', creation: ts(t), modified: ts(t) });
  for (let k = 0; k < 230; k += 1) add(k, T0 + k * 3600000);
  const base = { owner: 'ana@acme.example', creation: ts(T0), modified: ts(T0) };
  const docs = {
    'CRM Lead': leads,
    'CRM Deal': [{ name: 'CRM-DEAL-2026-00001', organization: 'Acme', lead: 'CRM-LEAD-2026-00002', status: 'Qualification', deal_owner: 'ana@acme.example', deal_value: 12000, annual_revenue: 0, currency: 'EUR', probability: 10, expected_closure_date: '2026-03-31', closed_date: null, lost_reason: null, ...base }],
    'CRM Organization': [{ name: 'Acme', organization_name: 'Acme', website: 'https://acme.example', industry: 'Software', territory: 'Europe', no_of_employees: '11-50', annual_revenue: 1000000, currency: 'EUR', ...base }],
    Contact: [{ name: 'Mila Petrova', full_name: 'Mila Petrova', first_name: 'Mila', last_name: 'Petrova', email_id: 'mila@acme.example', mobile_no: null, company_name: 'Acme', designation: 'CTO', ...base }],
    'CRM Task': [{ name: 'TASK-1', title: 'Call Mila', status: 'Todo', priority: 'High', assigned_to: 'ana@acme.example', due_date: '2026-01-05 10:00:00', reference_doctype: 'CRM Deal', reference_docname: 'CRM-DEAL-2026-00001', ...base }],
    'FCRM Note': [{ name: 'NOTE-1', title: 'Kickoff', content: '<p>Went well</p>', reference_doctype: 'CRM Deal', reference_docname: 'CRM-DEAL-2026-00001', ...base }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `token ${KEY}:${SECRET}`) return { status: 401, json: { exc_type: 'AuthenticationError', exception: 'frappe.exceptions.AuthenticationError' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { exc_type: 'TooManyRequestsError' } };
    if (req.path === '/api/method/frappe.auth.get_logged_user') return { json: { message: 'ana@acme.example' } };
    const m = decodeURIComponent(req.path).match(/^\/api\/resource\/(.+)$/);
    const rows = m && docs[m[1]];
    if (!rows) return { status: 404, json: { exc_type: 'DoesNotExistError' } };
    const f = req.query.get('filters');
    const since = f ? JSON.parse(f)[0][2] : null;
    const kept = since ? rows.filter((r) => r.modified >= since) : rows;
    const start = Number(req.query.get('limit_start') || 0);
    const len = Number(req.query.get('limit_page_length') || 20);
    return { json: { data: kept.slice(start, start + len) } };
  };
  return { key: KEY, secret: SECRET, handler, advance: () => { const t = Date.now(); add(230, t); leads[0].status = 'Qualified'; leads[0].modified = ts(t); } };
};

module.exports = { createFrappeCrmApi, ORIGIN };
