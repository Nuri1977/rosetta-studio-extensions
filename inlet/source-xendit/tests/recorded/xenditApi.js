'use strict';
// Recorded Xendit API for the tests, written by hand in the shape of
// Xendit's API reference (developers.xendit.co); NOT captured from a real
// account. Every name and address in it is made up.
//
// Basic auth with the secret key and an empty password. /v2/invoices is a
// bare array paged by last_invoice_id; the newer lists answer
// { data, has_more, links } and take limit and after_id. /transactions also
// takes updated[gte]. Errors are { error_code, message }; one 429.

const ORIGIN = 'https://api.xendit.co';
const AUTH = `Basic ${Buffer.from('xnd_development_recorded:').toString('base64')}`;
const HOUR = 3600 * 1000;

const createXenditApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const invoices = Array.from({ length: 150 }, (_, k) => ({ id: `inv${k}`, external_id: `order-${k}`, user_id: 'biz1', status: k % 4 ? 'PAID' : 'EXPIRED', merchant_name: 'Acme', amount: 150000, paid_amount: k % 4 ? 150000 : null, currency: 'IDR', payer_email: `buyer${k}@example.com`, description: 'Order', payment_method: k % 4 ? 'EWALLET' : null, payment_channel: k % 4 ? 'OVO' : null, bank_code: null, invoice_url: `https://checkout-staging.xendit.co/web/inv${k}`, items: [{ name: 'Item', quantity: 1, price: 150000 }], expiry_date: iso(T0 + k * HOUR + 24 * HOUR), paid_at: k % 4 ? iso(T0 + k * HOUR + 60000) : null, created: iso(T0 + k * HOUR), updated: iso(T0 + k * HOUR) }));
  const txn = (k) => ({ id: `txn_${k}`, product_id: `inv${k}`, type: k % 10 ? 'PAYMENT' : 'REFUND', status: 'SUCCESS', channel_category: 'EWALLET', channel_code: 'OVO', reference_id: `order-${k}`, account_identifier: null, currency: 'IDR', amount: 150000, net_amount: 145500, cashflow: k % 10 ? 'MONEY_IN' : 'MONEY_OUT', settlement_status: 'SETTLED', estimated_settlement_time: iso(T0 + k * HOUR + 24 * HOUR), business_id: 'biz1', fee: { xendit_fee: 4500, value_added_tax: 0, status: 'COMPLETED' }, created: iso(T0 + k * HOUR), updated: iso(T0 + k * HOUR) });
  const txns = Array.from({ length: 120 }, (_, k) => txn(k));
  const prs = Array.from({ length: 5 }, (_, k) => ({ id: `pr-${k}`, reference_id: `ref-${k}`, business_id: 'biz1', customer_id: null, currency: 'PHP', amount: 500, country: 'PH', status: 'SUCCEEDED', description: null, capture_method: 'AUTOMATIC', failure_code: null, payment_method: { id: `pm-${k}`, type: 'EWALLET', reusability: 'ONE_TIME_USE' }, metadata: {}, created: iso(T0), updated: iso(T0) }));
  const refunds = [{ id: 'rfd-1', payment_request_id: 'pr-1', invoice_id: null, payment_id: 'py-1', reference_id: 'ref-1', amount: 100, currency: 'PHP', country: 'PH', channel_code: 'GCASH', status: 'SUCCEEDED', reason: 'REQUESTED_BY_CUSTOMER', failure_code: null, refund_fee_amount: 0, metadata: null, created: iso(T0), updated: iso(T0) }];
  const methods = [{ id: 'pm-1', type: 'EWALLET', status: 'ACTIVE', reusability: 'MULTIPLE_USE', country: 'PH', customer_id: 'cust-1', reference_id: 'ref-pm-1', description: null, metadata: {}, ewallet: { channel_code: 'GCASH' }, created: iso(T0), updated: iso(T0) }];
  const after = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 10), 100);
    const at = q.get('after_id') ? rows.findIndex((r) => r.id === q.get('after_id')) + 1 : 0;
    const data = rows.slice(at, at + limit);
    return { json: { data, has_more: at + limit < rows.length, links: [] } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { error_code: 'INVALID_API_KEY', message: 'API key is not authorized for this API service' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error_code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' } };
    const q = req.query;
    if (req.path === '/balance') return { json: { balance: 1000000 } };
    if (req.path === '/v2/invoices') {
      const limit = Math.min(Number(q.get('limit') || 10), 100);
      const at = q.get('last_invoice_id') ? invoices.findIndex((r) => r.id === q.get('last_invoice_id')) + 1 : 0;
      return { json: invoices.slice(at, at + limit) };
    }
    if (req.path === '/transactions') {
      const since = q.get('updated[gte]') ? Date.parse(q.get('updated[gte]')) : 0;
      return after(txns.filter((t) => Date.parse(t.updated) >= since), q);
    }
    if (req.path === '/payment_requests') return after(prs, q);
    if (req.path === '/refunds') return after(refunds, q);
    if (req.path === '/v2/payment_methods') return after(methods, q);
    return { status: 404, json: { error_code: 'NOT_FOUND', message: 'Not found' } };
  };
  return { handler, advance: () => txns.push(txn(120)) };
};

module.exports = { createXenditApi, ORIGIN };
