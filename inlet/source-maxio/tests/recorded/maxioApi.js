'use strict';
// Recorded Maxio Advanced Billing API for the tests, written by hand in the
// shape of Maxio's API reference (developers.maxio.com); NOT captured from a
// real site. Every name in it is made up.
//
// HTTP Basic with the API key as user name and x as password, on
// https://<subdomain>.chargify.com. Lists take page, per_page, direction,
// date_field and start_datetime; customers, subscriptions, products and events
// come wrapped ([{ customer: {...} }]), invoices as { invoices: [...] }.
// Errors are { errors: [...] }; one 429 on the way.

const ORIGIN = 'https://acme.chargify.com';
const KEY = 'maxio_recorded_key';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '-00:00');

const createMaxioApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const customers = [];
  const addCustomer = (k, t) => customers.push({ customer: { id: k + 1, first_name: `First${k}`, last_name: `Last${k}`, email: `c${k}@acme.example`, organization: k % 3 ? null : `Org ${k}`, reference: `ref-${k}`, city: 'Skopje', state: null, country: 'MK', zip: '1000', vat_number: null, parent_id: null, portal_customer_created_at: null, created_at: iso(t), updated_at: iso(t) } });
  for (let k = 0; k < 450; k += 1) addCustomer(k, T0 + k * HOUR);
  const subscriptions = [{ subscription: { id: 9001, state: 'active', customer: { id: 1 }, product: { id: 31, handle: 'pro-monthly' }, balance_in_cents: 0, total_revenue_in_cents: 5800, product_price_in_cents: 2900, currency: 'USD', payment_collection_method: 'automatic', current_period_started_at: iso(T0), current_period_ends_at: iso(T0 + 31 * 24 * HOUR), next_assessment_at: iso(T0 + 31 * 24 * HOUR), trial_ended_at: null, activated_at: iso(T0), canceled_at: null, cancel_at_end_of_period: false, coupon_codes: ['WELCOME'], created_at: iso(T0), updated_at: iso(T0) } }];
  const products = [{ product: { id: 31, name: 'Pro', handle: 'pro-monthly', description: 'Pro plan', price_in_cents: 2900, interval: 1, interval_unit: 'month', trial_price_in_cents: null, product_family: { id: 4, name: 'Plans' }, archived_at: null, created_at: iso(T0), updated_at: iso(T0) } }];
  const invoices = [{ uid: 'inv_8abc', number: '1001', status: 'paid', customer_id: 1, subscription_id: 9001, issue_date: '2026-01-01', due_date: '2026-01-01', paid_date: '2026-01-01', currency: 'USD', subtotal_amount: '29.0', tax_amount: '0.0', total_amount: '29.0', paid_amount: '29.0', due_amount: '0.0', line_items: [{ title: 'Pro', amount: '29.0' }], created_at: iso(T0), updated_at: iso(T0) }];
  const events = [{ event: { id: 501, key: 'signup_success', message: 'Signup success', subscription_id: 9001, customer_id: 1, event_specific_data: null, created_at: iso(T0) } }];
  const field = (o, f) => Object.values(o).length === 1 && typeof Object.values(o)[0] === 'object' && !Array.isArray(Object.values(o)[0]) && Object.keys(o)[0] !== 'uid' ? Object.values(o)[0][f] : o[f];
  const page = (rows, q) => {
    const per = Number(q.get('per_page') || 20);
    const p = Number(q.get('page') || 1);
    const df = q.get('date_field');
    const s = q.get('start_datetime');
    const kept = df && s ? rows.filter((r) => Date.parse(field(r, df)) >= Date.parse(s)) : rows;
    return kept.slice((p - 1) * per, p * per);
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${KEY}:x`).toString('base64')}`) return { status: 401, json: { errors: ['HTTP Basic: Access denied.'] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: ['Too many requests'] } };
    const lists = { '/customers.json': customers, '/subscriptions.json': subscriptions, '/products.json': products, '/events.json': events };
    if (lists[req.path]) return { json: page(lists[req.path], req.query) };
    if (req.path === '/invoices.json') return { json: { invoices: page(invoices, req.query) } };
    return { status: 404, json: { errors: ['Not found'] } };
  };
  return { key: KEY, handler, advance: () => { addCustomer(450, Date.now()); customers[0].customer.email = 'renamed@acme.example'; customers[0].customer.updated_at = iso(Date.now()); } };
};

module.exports = { createMaxioApi, ORIGIN };
