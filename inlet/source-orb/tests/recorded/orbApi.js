'use strict';
// Recorded Orb API for the tests, written by hand in the shape of Orb's API
// reference (docs.withorb.com); NOT captured from a real account. Every name
// and address in it is made up.
//
// Bearer key. Lists answer { data, pagination_metadata: { has_more,
// next_cursor } } and take limit (100 at most) and cursor. Amounts are decimal
// text. Errors are { type, status, title, detail }; one 429.

const ORIGIN = 'https://api.withorb.com';
const AUTH = 'Bearer orb_recorded_key';
const HOUR = 3600 * 1000;

const createOrbApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('Z', '+00:00');
  const customers = Array.from({ length: 120 }, (_, k) => ({ id: `cus_${k}`, external_customer_id: `acct-${k}`, name: `Customer ${k}`, email: `billing${k}@example.com`, currency: 'USD', balance: k % 10 ? '0.00' : '-25.00', timezone: 'Etc/UTC', payment_provider: k % 2 ? 'stripe_charge' : null, auto_collection: Boolean(k % 2), billing_address: null, metadata: {}, created_at: iso(T0 + k * HOUR) }));
  const plans = [{ id: 'plan_1', external_plan_id: 'pro', name: 'Pro', description: '', status: 'active', currency: 'USD', net_terms: 30, version: 2, prices: [{ id: 'price_1', model_type: 'unit', unit_config: { unit_amount: '0.01' } }], metadata: {}, created_at: iso(T0) }];
  const subscriptions = customers.slice(0, 40).map((c, k) => ({ id: `sub_${k}`, customer: { id: c.id }, plan: { id: 'plan_1' }, status: k % 8 ? 'active' : 'ended', start_date: iso(T0), end_date: k % 8 ? null : iso(T0 + 30 * 24 * HOUR), current_billing_period_start_date: iso(T0 + 30 * 24 * HOUR), current_billing_period_end_date: iso(T0 + 60 * 24 * HOUR), net_terms: 30, auto_collection: true, metadata: {}, created_at: iso(T0) }));
  const inv = (k) => ({ id: `inv_${k}`, invoice_number: `ORB-${1000 + k}`, customer: { id: `cus_${k % 40}` }, subscription: { id: `sub_${k % 40}` }, status: k % 5 ? 'paid' : 'issued', currency: 'USD', subtotal: '120.50', total: '120.50', amount_due: k % 5 ? '0.00' : '120.50', invoice_date: iso(T0 + k * HOUR), due_date: iso(T0 + k * HOUR + 30 * 24 * HOUR), issued_at: iso(T0 + k * HOUR), paid_at: k % 5 ? iso(T0 + k * HOUR + 24 * HOUR) : null, voided_at: null, line_items: [{ name: 'API calls', quantity: 12050, amount: '120.50' }], created_at: iso(T0 + k * HOUR) });
  const invoices = Array.from({ length: 230 }, (_, k) => inv(k));
  const creditNotes = [{ id: 'cn_1', credit_note_number: 'CN-1', invoice_id: 'inv_3', customer: { id: 'cus_3' }, type: 'refund', reason: 'duplicate', subtotal: '20.00', total: '20.00', created_at: iso(T0) }];
  const list = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 20), 100);
    const from = q.get('cursor') ? Number(q.get('cursor').slice(2)) : 0;
    const more = from + limit < rows.length;
    return { json: { data: rows.slice(from, from + limit), pagination_metadata: { has_more: more, next_cursor: more ? `c_${from + limit}` : null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { type: 'https://docs.withorb.com/reference/error-responses#401-authentication-error', status: 401, title: 'Authentication error', detail: 'API key is invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, title: 'Too many requests', detail: 'Rate limit exceeded' } };
    const routes = { '/v1/customers': customers, '/v1/plans': plans, '/v1/subscriptions': subscriptions, '/v1/invoices': invoices, '/v1/credit_notes': creditNotes };
    if (routes[req.path]) return list(routes[req.path], req.query);
    return { status: 404, json: { status: 404, title: 'Not found', detail: 'Not found' } };
  };
  return { handler, advance: () => invoices.unshift(inv(230)) };
};

module.exports = { createOrbApi, ORIGIN };
