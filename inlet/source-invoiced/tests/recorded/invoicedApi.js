'use strict';
// Recorded Invoiced API for the tests, written by hand in the shape of
// Invoiced's API reference (developer.invoiced.com/api); NOT captured from a
// real account. Every name and number in it is made up.
//
// API key as the user name of HTTP basic auth, empty password, on
// https://api.invoiced.com. Lists take page, per_page and updated_after (unix
// seconds, records updated after it) and answer a bare JSON array, with the
// next page in the Link header and the count in X-Total-Count; times are unix
// seconds. Errors are { type, message }; one 429.

const ORIGIN = 'https://api.invoiced.com';
const KEY = 'recorded_invoiced_key';
const T = 1767607200; // 2026-01-05T10:00:00Z

const createInvoicedApi = () => {
  let calls = 0;
  const lists = {
    customers: [
      { id: 15444, object: 'customer', number: 'CUST-0001', name: 'Acme Corp', email: 'billing@example.com', type: 'company', autopay: false, payment_terms: 'NET 30', currency: 'usd', country: 'US', city: 'Austin', tax_id: null, parent_customer: null, created_at: T - 86400, updated_at: T - 86400, metadata: {} },
      { id: 15445, object: 'customer', number: 'CUST-0002', name: 'Jo Smith', type: 'person', autopay: true, currency: 'usd', created_at: T - 3600, updated_at: T - 3600, metadata: { tier: 'gold' } },
    ],
    invoices: [],
    credit_notes: [{ id: 2582, object: 'credit_note', customer: 15444, invoice: 46225, number: 'CN-0001', currency: 'usd', status: 'closed', draft: false, closed: true, paid: false, date: T, subtotal: 50, total: 50, balance: 0, created_at: T, updated_at: T, metadata: {} }],
    payments: [{ id: 20939, object: 'payment', customer: 15444, date: T, currency: 'usd', amount: 800, balance: 0, method: 'check', reference: '1450', source: 'keyed', voided: false, matched: true, created_at: T, updated_at: T, metadata: {} }],
    subscriptions: [{ id: 595, object: 'subscription', customer: 15445, plan: 'starter', quantity: 1, status: 'active', cycles: null, start_date: T - 86400 * 30, period_start: T, period_end: T + 86400 * 30, renews_next: T + 86400 * 30, cancel_at_period_end: false, canceled_at: null, recurring_total: 49, mrr: 49, created_at: T - 86400 * 30, updated_at: T, metadata: {} }],
  };
  const add = (k) => lists.invoices.push({ id: 46000 + k, object: 'invoice', customer: 15444, number: `INV-${String(k + 1).padStart(4, '0')}`, name: 'Invoice', currency: 'usd', status: 'not_sent', draft: false, closed: false, paid: false, autopay: false, date: T, due_date: T + 86400 * 30, payment_terms: 'NET 30', subtotal: 100, total: 100, balance: 100, subscription: null, url: `https://acme.invoiced.com/invoices/x${k}`, created_at: T + k, updated_at: T + k, metadata: {} });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    const want = `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`;
    if (req.headers.authorization !== want) return { status: 401, json: { type: 'authentication_error', message: 'Invalid API key: wrong' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { type: 'rate_limit_error', message: 'Too many requests' } };
    const name = req.path.slice(1);
    if (!lists[name]) return { status: 404, json: { type: 'invalid_request', message: 'Not found' } };
    const after = Number(req.query.get('updated_after') || 0);
    const list = lists[name].filter((r) => r.updated_at > after);
    const size = Number(req.query.get('per_page') || 50);
    const p = Number(req.query.get('page') || 1);
    const last = Math.max(1, Math.ceil(list.length / size));
    const at = (n) => `<${ORIGIN}/${name}?page=${n}&per_page=${size}&updated_after=${after}>`;
    const link = [`${at(1)}; rel="self"`, p < last ? `${at(p + 1)}; rel="next"` : null, `${at(last)}; rel="last"`].filter(Boolean).join(', ');
    return { headers: { link, 'x-total-count': String(list.length) }, json: list.slice((p - 1) * size, p * size) };
  };
  return { key: KEY, handler, advance: () => { add(215); lists.customers[0].updated_at = T + 1000; lists.customers[0].name = 'Acme Corporation'; } };
};

module.exports = { createInvoicedApi, ORIGIN };
