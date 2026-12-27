'use strict';
// Recorded MOCO API (v1) for the tests, written by hand in the shape of
// MOCO's API documentation (everii-group.github.io/mocoapp-api-docs); NOT
// captured from a real account. Every name in it is made up.
//
// "Authorization: Token token=<key>" on https://<sub>.mocoapp.com/api/v1.
// Lists are plain arrays, 100 a page, with the next page in the Link header
// and X-Page / X-Total headers; they take page and updated_after. Errors are
// { message }; one 429 on the way.

const ORIGIN = 'https://acme.mocoapp.com';
const KEY = 'mocokey123';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
const day = (t) => new Date(t).toISOString().slice(0, 10);

const createMocoApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * DAY;
  const stamp = { created_at: iso(T0), updated_at: iso(T0) };
  const user = { id: 9, firstname: 'Pat', lastname: 'Doe' };
  const lists = {
    companies: [{ id: 1, type: 'customer', name: 'Acme GmbH', identifier: 'K-1', website: 'https://acme.example', email: 'office@acme.example', phone: '', country_code: 'DE', currency: 'EUR', vat_identifier: '', user, tags: ['key'], custom_properties: {}, ...stamp }],
    'contacts/people': [{ id: 2, gender: 'F', firstname: 'Ana', lastname: 'Berg', title: '', job_position: 'CTO', work_email: 'ana@acme.example', work_phone: '', mobile_phone: '', company: { id: 1, name: 'Acme GmbH' }, tags: [], ...stamp }],
    projects: [{ id: 3, identifier: 'P-1', name: 'Website', active: true, billable: true, fixed_price: false, retainer: false, start_date: day(T0), finish_date: null, currency: 'EUR', budget: 10000, hourly_rate: 120, customer: { id: 1, name: 'Acme GmbH' }, leader: user, tags: [], custom_properties: {}, ...stamp }],
    users: [{ id: 9, firstname: 'Pat', lastname: 'Doe', active: true, extern: false, email: 'pat@example.com', mobile_phone: '', unit: { id: 4, name: 'Dev' }, ...stamp }],
    activities: [],
    invoices: [{ id: 5, identifier: 'R-1', title: 'Website', status: 'paid', date: day(T0), due_date: day(T0 + 14 * DAY), customer_id: 1, project_id: 3, currency: 'EUR', net_total: 1000, tax: 19, gross_total: 1190, tags: [], ...stamp }],
    deals: [{ id: 6, name: 'Relaunch', status: 'won', money: 20000, currency: 'EUR', reminder_date: null, closed_on: day(T0), user, company: { id: 1 }, deal_category: { id: 1, name: 'Contact' }, ...stamp }],
  };
  const addActivity = (t) => lists.activities.push({ id: 1000 + lists.activities.length, date: day(t), hours: 1.5, seconds: 5400, description: 'Work', billed: false, billable: true, tag: '', hourly_rate: 120, project: { id: 3 }, task: { id: 7 }, customer: { id: 1 }, user, remote_service: null, remote_id: null, timer_started_at: null, created_at: iso(t), updated_at: iso(t) });
  for (let k = 0; k < 150; k += 1) addActivity(T0 + k * 3600000);
  const handler = (req) => {
    if (req.headers.authorization !== `Token token=${KEY}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limit exceeded' } };
    const key = req.path.replace('/api/v1/', '');
    const all = lists[key];
    if (!all) return { status: 404, json: { message: 'Not found' } };
    const after = req.query.get('updated_after');
    const l = after ? all.filter((r) => r.updated_at > after) : all;
    const page = Number(req.query.get('page') || 1);
    const headers = { 'x-page': String(page), 'x-per-page': '100', 'x-total': String(l.length) };
    if (page * 100 < l.length) {
      const q = new URLSearchParams(req.query); q.set('page', String(page + 1));
      headers.link = `<${ORIGIN}${req.path}?${q}>; rel="next"`;
    }
    return { headers, json: l.slice((page - 1) * 100, page * 100) };
  };
  return { key: KEY, handler, advance: () => addActivity(Date.now() - 1000) };
};

module.exports = { createMocoApi, ORIGIN };
