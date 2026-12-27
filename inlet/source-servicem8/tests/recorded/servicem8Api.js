'use strict';
// Recorded ServiceM8 REST API (1.0) for the tests, written by hand in the
// shape of ServiceM8's developer documentation (developer.servicem8.com); NOT
// captured from a real account. Every name in it is made up.
//
// X-API-Key header on api.servicem8.com/api_1.0. Lists (job.json, ...) answer a
// plain array; cursor=-1 starts paging, the next cursor comes in the
// x-next-cursor header (absent on the last page), at most 1000 per page.
// $filter takes "edit_date gt 'YYYY-MM-DD HH:MM:SS'". Times are written
// "YYYY-MM-DD HH:MM:SS" with no offset. Errors are { message }; one 429.

const ORIGIN = 'https://api.servicem8.com';
const KEY = 'sm8_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const st = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');
const u = (p, k) => `${p}${String(k).padStart(7, '0')}-0000-4000-8000-000000000000`;

const createServicem8Api = () => {
  let calls = 0;
  const data = { job: [], company: [], jobactivity: [] };
  const addJob = (k) => data.job.push({ uuid: u('a', k), active: k % 25 === 24 ? 0 : 1, generated_job_id: `${1000 + k}`, status: ['Quote', 'Work Order', 'Invoice', 'Completed'][k % 4], date: '2026-01-05', company_uuid: u('c', k % 4), created_by_staff_uuid: u('s', 1), category_uuid: '', queue_uuid: '', job_address: `${k} Main St, Skopje`, billing_address: '', job_description: `Fix tap ${k}`, work_done_description: '', purchase_order_number: '', total_invoice_amount: `${(k * 12.5).toFixed(2)}`, payment_amount: '0.00', payment_method: '', payment_received: k % 4 === 3 ? 1 : 0, invoice_sent: k % 4 >= 2 ? 1 : 0, quote_sent: 1, quote_date: '2026-01-02 09:00:00', work_order_date: '', invoice_date: '', completion_date: '', geo_city: 'Skopje', geo_country: 'MK', lat: 41.99, lng: 21.43, badges: '[]', edit_date: st(T0 + k * 6 * H) });
  for (let k = 0; k < 1300; k += 1) addJob(k);
  data.company = [0, 1, 2, 3].map((k) => ({ uuid: u('c', k), active: 1, name: k === 3 ? 'Jane Doe' : `Client ${k}`, is_individual: k === 3 ? 1 : 0, parent_company_uuid: '', abn_number: '', website: '', address: 'Skopje', billing_address: '', address_city: 'Skopje', address_state: '', address_postcode: '1000', address_country: 'MK', payment_terms: '14 days', tax_rate_uuid: '', badges: '[]', edit_date: st(T0 + k * 24 * H) }));
  data.jobactivity = [0, 1, 2, 3, 4, 5].map((k) => ({ uuid: u('b', k), active: 1, edit_date: st(T0 + k * 12 * H), edit_by_staff_uuid: u('s', 1), job_uuid: u('a', k), staff_uuid: u('s', 2), start_date: '2026-01-06 08:00:00', end_date: '2026-01-06 10:00:00', activity_was_scheduled: k % 2 ? '1' : '0', activity_was_recorded: k % 2 ? '0' : '1', activity_was_automated: '0', has_been_opened: '1', has_been_opened_timestamp: '2026-01-05 18:00:00', travel_time_in_seconds: 900, travel_distance_in_meters: 4200, material_uuid: '' }));
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { errorCode: 401, message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errorCode: 429, message: 'Rate limit exceeded' } };
    const name = req.path.replace('/api_1.0/', '').replace('.json', '');
    if (!data[name]) return { status: 404, json: { errorCode: 404, message: 'Not found' } };
    const f = (req.query.get('$filter') || '').match(/^edit_date gt '([^']+)'$/);
    const rows = data[name].filter((r) => !f || r.edit_date > f[1]);
    const top = Math.min(Number(req.query.get('$top') || 1000), 1000);
    const cursor = req.query.get('cursor');
    if (cursor === null) return { json: rows };
    const from = cursor === '-1' ? 0 : rows.findIndex((r) => r.uuid === cursor);
    const chunk = rows.slice(from, from + top);
    const headers = from + top < rows.length ? { 'x-next-cursor': rows[from + top].uuid } : {};
    return { headers, json: chunk };
  };
  return { key: KEY, handler, advance: () => { addJob(1300); data.job[1299].status = 'Completed'; } };
};

module.exports = { createServicem8Api, ORIGIN };
