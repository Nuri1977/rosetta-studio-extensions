'use strict';
// Recorded Kommo API v4 for the tests, written by hand in the shape of
// Kommo's API documentation (developers.kommo.com); NOT captured from a real
// account. Every name and address in it is made up.
//
// Bearer long-lived token. Lists are HAL: { _page, _links: { self, next },
// _embedded: { leads: [...] } }, 250 at most, times in unix seconds; a list
// with nothing in it answers 204 with no body. Errors are
// { title, status, detail }; one 429.

const ORIGIN = 'https://mycompany.kommo.com';
const TOKEN = 'kommo_recorded';
const HOUR = 3600 * 1000;

const createKommoApi = () => {
  let calls = 0;
  const T0 = Math.floor((Date.now() - 30 * 24 * HOUR) / 1000);
  const now = () => Math.floor(Date.now() / 1000);
  const lead = (k, t = T0 + k * 60) => ({ id: k, name: `Deal ${k}`, price: 1000 + k, status_id: k % 10 === 0 ? 142 : 101, pipeline_id: 1, loss_reason_id: null, responsible_user_id: 1, group_id: 0, created_by: 1, updated_by: 1, created_at: t, updated_at: t, closed_at: k % 10 === 0 ? t : null, closest_task_at: null, is_deleted: false, score: null, account_id: 9, custom_fields_values: k === 1 ? [{ field_id: 5, field_name: 'Source', values: [{ value: 'Web' }] }] : null, _links: { self: { href: `/api/v4/leads/${k}` } }, _embedded: { tags: [{ id: 1, name: 'hot' }], companies: [{ id: 1 }] } });
  const leads = Array.from({ length: 260 }, (_, k) => lead(k + 1));
  const contacts = [1, 2].map((k) => ({ id: k, name: `Ana Test${k}`, first_name: 'Ana', last_name: `Test${k}`, responsible_user_id: 1, group_id: 0, created_by: 1, updated_by: 1, created_at: T0, updated_at: T0, closest_task_at: null, is_deleted: false, custom_fields_values: [{ field_code: 'EMAIL', values: [{ value: `ana${k}@example.com` }] }], _embedded: { tags: [] } }));
  const companies = [{ id: 1, name: 'Example Ltd', responsible_user_id: 1, group_id: 0, created_by: 1, updated_by: 1, created_at: T0, updated_at: T0, closest_task_at: null, is_deleted: false, custom_fields_values: null, _embedded: { tags: [] } }];
  const tasks = [{ id: 1, text: 'Call back', task_type_id: 1, entity_id: 1, entity_type: 'leads', is_completed: false, duration: 0, complete_till: T0 + 86400, responsible_user_id: 1, group_id: 0, created_by: 1, updated_by: 1, created_at: T0, updated_at: T0, result: [] }];
  const pipelines = [{ id: 1, name: 'Sales', sort: 1, is_main: true, is_unsorted_on: true, is_archive: false, account_id: 9, _embedded: { statuses: [{ id: 101, name: 'New' }, { id: 142, name: 'Won' }, { id: 143, name: 'Lost' }] } }];
  const users = [{ id: 1, name: 'Owner', email: 'owner@example.com', lang: 'en', rights: { leads: { view: 'A' }, is_admin: true } }];
  const list = (key, all, req) => {
    const from = req.query.get('filter[updated_at][from]');
    const rows = from ? all.filter((r) => r.updated_at >= Number(from)) : all;
    const p = Number(req.query.get('page') || 1);
    const limit = Math.min(Number(req.query.get('limit') || 50), 250);
    const items = rows.slice((p - 1) * limit, p * limit);
    if (!items.length) return { status: 204 };
    const q = new URLSearchParams(req.query);
    q.set('page', String(p + 1));
    const links = { self: { href: `${ORIGIN}${req.path}?${req.query}` } };
    if (p * limit < rows.length) links.next = { href: `${ORIGIN}${req.path}?${q}` };
    return { json: { _page: p, _links: links, _embedded: { [key]: items } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { title: 'Unauthorized', type: 'https://httpstatus.es/401', status: 401, detail: 'Invalid access token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { title: 'Too Many Requests', status: 429, detail: 'Too many requests' } };
    const p = req.path.replace('/api/v4', '');
    if (p === '/account') return { json: { id: 9, name: 'My company', subdomain: 'mycompany' } };
    if (p === '/leads') return list('leads', leads, req);
    if (p === '/contacts') return list('contacts', contacts, req);
    if (p === '/companies') return list('companies', companies, req);
    if (p === '/tasks') return list('tasks', tasks, req);
    if (p === '/leads/pipelines') return list('pipelines', pipelines, req);
    if (p === '/users') return list('users', users, req);
    return { status: 404, json: { title: 'Not Found', status: 404, detail: 'Not found' } };
  };
  const advance = () => { leads[0] = { ...leads[0], status_id: 143, updated_at: now() }; leads.push(lead(261, now())); tasks.length = 0; };
  return { handler, token: TOKEN, advance };
};

module.exports = { createKommoApi, ORIGIN };
