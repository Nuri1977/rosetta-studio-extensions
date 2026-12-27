'use strict';
// Recorded Scoro answers for the tests, written by hand in the shape of
// Scoro's API v2 documentation (api.scoro.com); NOT captured from a real
// account. Every name in it is made up.
//
// Every call is a POST to <account>.scoro.com/api/v2/<module>/list with
// { lang, company_account_id, apiKey, request, per_page, page, filter } in the
// body. Lists answer { status, statusCode, messages, data };
// filter.modified_date.from_date keeps later records. Errors are
// { status: 'ERROR', messages: { error: [...] } }. One 429 on the way.

const ORIGIN = 'https://acme.scoro.com';
const KEY = 'scoro_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const stamp = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');

const createScoroApi = () => {
  let calls = 0;
  const task = (k, t = T0 + k * H) => ({ activity_id: k, event_name: `Task ${k}`, project_id: 1 + (k % 3), company_id: 10, owner_id: 1 + (k % 2), status: k % 3 ? 'task_status1' : 'task_status4', is_completed: k % 3 === 0, datetime_due: stamp(T0 + 10 * 24 * H), duration_planned: '01:00:00', modified_date: stamp(t) });
  const tasks = [];
  for (let k = 1; k <= 210; k += 1) tasks.push(task(k));
  const modules = {
    projects: [[1, 2, 3].map((k) => ({ project_id: k, no: `P-${k}`, project_name: `Project ${k}`, company_id: 10, company_name: 'Client Co', manager_id: 1, status: 'inprogress', status_name: 'In progress', date: '2026-01-02', deadline: '2026-06-30', duration: '100:00', budget_type: 'quote', is_private: false, modified_date: stamp(T0 + k * H) })), true],
    contacts: [[10, 11, 12, 13].map((k) => ({ contact_id: k, contact_type: k === 10 ? 'company' : 'person', name: `Name ${k}`, lastname: k === 10 ? '' : 'Tamm', id_code: '', position: '', manager_id: 1, means_of_contact: { email: [`c${k}@co.example`], phone: [] }, is_supplier: false, is_client: true, modified_date: stamp(T0 + k * H) })), true],
    tasks: [tasks, true],
    invoices: [[1, 2].map((k) => ({ id: k, no: `INV-${k}`, company_id: 10, project_id: 1, sum: 1200.5, vat_sum: 240.1, currency: 'EUR', date: '2026-01-15', deadline: '2026-01-29', status: 'unpaid', paid_sum: 0, modified_date: stamp(T0 + k * H) })), true],
    timeEntries: [[1, 2, 3, 4, 5].map((k) => ({ time_entry_id: k, event_id: k, user_id: 1, time_entry_type: 'task', start_datetime: stamp(T0 + k * H), end_datetime: stamp(T0 + k * H + 1800000), duration: '00:30:00', billable_duration: '00:30:00', is_billable: true, is_confirmed: k < 3, modified_date: stamp(T0 + k * H) })), true],
    users: [[1, 2].map((k) => ({ id: k, username: `user${k}`, firstname: 'Kadri', lastname: `U${k}`, email: `u${k}@co.example`, is_active: true, position: 'PM' })), false],
  };
  const handler = (req) => {
    const b = req.body || {};
    if (req.method !== 'POST' || b.apiKey !== KEY || b.company_account_id !== 'acme') return { status: 401, json: { status: 'ERROR', statusCode: 401, messages: { error: ['Invalid API key'] }, data: [] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 'ERROR', statusCode: 429, messages: { error: ['Too many requests'] }, data: [] } };
    const m = req.path.match(/^\/api\/v2\/(\w+)\/list$/);
    const t = m && modules[m[1]];
    if (!t) return { status: 404, json: { status: 'ERROR', statusCode: 404, messages: { error: ['Not found'] }, data: [] } };
    let rows = t[0];
    const since = b.filter && b.filter.modified_date && b.filter.modified_date.from_date;
    if (t[1] && !since) return { status: 400, json: { status: 'ERROR', statusCode: 400, messages: { error: ['test expects a filter'] }, data: [] } };
    if (since) rows = rows.filter((r) => Date.parse(`${r.modified_date.replace(' ', 'T')}Z`) >= Date.parse(since));
    const per = Number(b.per_page || 10);
    const page = Number(b.page || 1);
    return { json: { status: 'OK', statusCode: 200, messages: null, data: rows.slice((page - 1) * per, page * per) } };
  };
  const advance = () => {
    tasks[6] = { ...task(7, T0 + 900 * H), is_completed: true };
    tasks.push(task(211, T0 + 901 * H));
  };
  return { key: KEY, handler, advance };
};

module.exports = { createScoroApi, ORIGIN };
