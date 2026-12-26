'use strict';
// Recorded SumUp API for the tests, written by hand in the shape of SumUp's
// API reference (developer.sumup.com/api); NOT captured from a real account.
// Every name in it is made up.
//
// Bearer key. Transaction history answers { items, links } and takes limit,
// order, oldest_time and oldest_ref (the id to read after). Payouts are a
// bare array between start_date and end_date; readers answer { items };
// checkouts a bare array. Errors are { message, error_code }; one 429.

const ORIGIN = 'https://api.sumup.com';
const AUTH = 'Bearer sup_sk_recorded';
const HOUR = 3600 * 1000;

const createSumupApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const tx = (k) => ({ id: `tx-${k}`, transaction_code: `TC${1000 + k}`, transaction_id: `tid-${k}`, type: k % 12 ? 'PAYMENT' : 'REFUND', status: k % 20 ? 'SUCCESSFUL' : 'FAILED', amount: 12.5, currency: 'EUR', payment_type: 'POS', card_type: k % 2 ? 'VISA' : 'MASTERCARD', entry_mode: 'contactless', installments_count: 1, product_summary: 'Coffee', payouts_total: 1, payouts_received: 1, payout_plan: 'SINGLE_PAYMENT', refunded_amount: 0, user: 'shop@example.com', client_transaction_id: null, timestamp: iso(T0 + k * HOUR) });
  const txs = Array.from({ length: 250 }, (_, k) => tx(k));
  const payouts = Array.from({ length: 12 }, (_, k) => ({ id: 100 + k, type: 'PAYOUT', status: 'SUCCESSFUL', amount: 250.5, fee: 3.2, currency: 'EUR', date: iso(T0 + k * 24 * HOUR).slice(0, 10), reference: `PO-${k}`, transaction_code: `TC${1000 + k}` }));
  const readers = { items: [{ id: 'rdr_1', name: 'Counter', status: 'paired', device: { identifier: 'S1', model: 'solo' }, metadata: {}, created_at: iso(T0), updated_at: iso(T0) }] };
  const checkouts = [{ id: 'co-1', checkout_reference: 'web-1', merchant_code: 'MH4H92C7', description: 'Online order', amount: 30, currency: 'EUR', status: 'PAID', date: iso(T0), valid_until: null, transactions: [{ id: 'tx-0' }] }];
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { error_code: 'NOT_AUTHORIZED', message: 'Invalid access token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error_code: 'TOO_MANY_REQUESTS', message: 'Too many requests' } };
    const q = req.query;
    if (req.path === '/v0.1/me') return { json: { merchant_profile: { merchant_code: 'MH4H92C7', company_name: 'Corner Cafe' } } };
    if (req.path === '/v2.1/merchants/MH4H92C7/transactions/history') {
      const since = q.get('oldest_time') ? Date.parse(q.get('oldest_time')) : 0;
      let rows = txs.filter((t) => Date.parse(t.timestamp) >= since);
      if (q.get('oldest_ref')) rows = rows.slice(rows.findIndex((t) => t.id === q.get('oldest_ref')) + 1);
      const limit = Math.min(Number(q.get('limit') || 10), 100);
      const items = rows.slice(0, limit);
      return { json: { items, links: rows.length > limit ? [{ rel: 'next', href: `limit=${limit}&oldest_ref=${items[items.length - 1].id}` }] : [] } };
    }
    if (req.path === '/v1.0/merchants/MH4H92C7/payouts') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(q.get('start_date') || '') || !/^\d{4}-\d{2}-\d{2}$/.test(q.get('end_date') || '')) return { status: 400, json: { error_code: 'INVALID', message: 'start_date and end_date are required' } };
      return { json: payouts.filter((p) => p.date >= q.get('start_date') && p.date <= q.get('end_date')) };
    }
    if (req.path === '/v0.1/merchants/MH4H92C7/readers') return { json: readers };
    if (req.path === '/v0.1/checkouts') return { json: checkouts };
    return { status: 404, json: { error_code: 'NOT_FOUND', message: 'Not found' } };
  };
  return { handler, advance: () => txs.push(tx(250)) };
};

module.exports = { createSumupApi, ORIGIN };
