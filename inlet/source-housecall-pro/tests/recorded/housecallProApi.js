'use strict';
// Recorded Housecall Pro API for the tests, written by hand in the shape of
// Housecall Pro's public API documentation (docs.housecallpro.com); NOT
// captured from a real account. Every name in it is made up.
//
// Authorization: Token <key> on https://api.housecallpro.com. Lists answer
// { page, page_size, total_pages, total_items, <kind> } and take page and
// page_size. One 429 on the way.

const ORIGIN = 'https://api.housecallpro.com';
const KEY = 'hcp_recorded_key';
const DAY = 86400000;

const createHousecallProApi = () => {
  let calls = 0;
  const T0 = Date.now() - 300 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const customers = [];
  const addCustomer = (k) => customers.push({ id: `cus_${String(k).padStart(6, '0')}`, first_name: 'Customer', last_name: `${k}`, email: `c${k}@example.com`, mobile_number: '5555550111', home_number: null, work_number: null, company: k === 1 ? 'Acme Rentals' : null, notifications_enabled: true, lead_source: 'Google', notes: null, tags: k === 1 ? ['vip'] : [], addresses: [{ id: `adr_${k}`, type: 'service', street: '10 Oak St', city: 'Austin', state: 'TX', zip: '78701', country: 'US' }], created_at: iso(T0 + k * 3600000), updated_at: iso(T0 + DAY + k * 3600000) });
  for (let k = 1; k <= 150; k += 1) addCustomer(k);
  const jobs = [{ id: 'job_1', invoice_number: '1001', description: 'AC tune-up', customer: { id: 'cus_000001', first_name: 'Customer' }, address: { id: 'adr_1' }, work_status: 'complete unrated', schedule: { scheduled_start: iso(T0 + 3 * DAY), scheduled_end: iso(T0 + 3 * DAY + 7200000), arrival_window: 60 }, work_timestamps: { on_my_way_at: null, started_at: iso(T0 + 3 * DAY), completed_at: iso(T0 + 3 * DAY + 5400000) }, total_amount: 18900, outstanding_balance: 0, assigned_employees: [{ id: 'pro_1' }], tags: ['maintenance'], lead_source: 'Google', created_at: iso(T0 + 2 * DAY), updated_at: iso(T0 + 3 * DAY) }];
  const estimates = [{ id: 'est_1', estimate_number: '501', work_status: 'scheduled', customer: { id: 'cus_000002' }, address: { id: 'adr_2' }, schedule: { scheduled_start: iso(T0 + 9 * DAY) }, options: [{ id: 'opt_1', name: 'New unit', total_amount: 650000 }], assigned_employees: [], lead_source: null, created_at: iso(T0 + 8 * DAY), updated_at: iso(T0 + 8 * DAY) }];
  const employees = [{ id: 'pro_1', first_name: 'Sam', last_name: 'Tech', email: 'sam@example.com', mobile_number: '5555550199', role: 'field tech', color_hex: '#ff8800', avatar_url: null, permissions: { can_add_and_edit_job: true } }];
  const page = (key, rows, q) => {
    const size = Math.min(Number(q.get('page_size') || 10), 100);
    const no = Number(q.get('page') || 1);
    return { json: { page: no, page_size: size, total_pages: Math.max(Math.ceil(rows.length / size), 1), total_items: rows.length, [key]: rows.slice((no - 1) * size, no * size) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${KEY}`) return { status: 401, json: { error: { message: 'Unauthorized' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { message: 'Too Many Requests' } } };
    const key = req.path.slice(1);
    const rows = { customers, jobs, estimates, employees }[key];
    return rows ? page(key, rows, req.query) : { status: 404, json: { error: { message: 'Not found' } } };
  };
  return { key: KEY, handler, advance: () => addCustomer(151) };
};

module.exports = { createHousecallProApi, ORIGIN };
