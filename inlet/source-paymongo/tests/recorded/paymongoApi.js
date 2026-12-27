'use strict';
// Recorded PayMongo answers for the tests, written by hand in the shape of
// PayMongo's API reference (developers.paymongo.com/reference); NOT captured
// from a real account. Every name in it is made up.
//
// Basic sign-in with the secret key as the username. Lists answer
// { data: [{ id, type, attributes }], has_more }, newest first, and page
// with limit and after (the last id read). Times are Unix seconds; amounts
// are in centavos. Errors are { errors: [{ code, detail }] }; one 429 on the way.

const ORIGIN = 'https://api.paymongo.com';
const KEY = 'sk_test_recordedKey123';
const T0 = Date.UTC(2026, 0, 1) / 1000;
const H = 3600;

const createPaymongoApi = () => {
  let calls = 0;
  const pay = (k) => ({ id: `pay_${String(k).padStart(6, '0')}`, type: 'payment', attributes: { amount: 10000 + k, balance_transaction_id: `bal_txn_${k}`, billing: { name: 'Juan Cruz', email: `juan${k}@co.example`, phone: null, address: null }, currency: 'PHP', description: `Order ${k}`, disputed: false, external_reference_number: null, fee: 350, foreign_fee: 0, livemode: false, net_amount: 9650 + k, origin: 'api', payment_intent_id: `pi_${k}`, payout: null, source: { id: `card_${k}`, type: 'card', brand: 'visa', country: 'PH', last4: '4242' }, statement_descriptor: 'ACME', status: k % 10 ? 'paid' : 'failed', tax_amount: null, metadata: null, refunds: [], taxes: [], available_at: T0 + k * H + 86400, created_at: T0 + k * H, credited_at: null, paid_at: k % 10 ? T0 + k * H : null, updated_at: T0 + k * H } });
  const payments = [];
  for (let k = 1; k <= 230; k += 1) payments.push(pay(k));
  const refunds = [1, 2].map((k) => ({ id: `ref_${k}`, type: 'refund', attributes: { amount: 5000, balance_transaction_id: `bal_txn_r${k}`, currency: 'PHP', livemode: false, metadata: null, notes: 'Customer request', payment_id: `pay_${String(k).padStart(6, '0')}`, payout_id: null, reason: 'requested_by_customer', status: 'succeeded', available_at: T0 + 300 * H, created_at: T0 + 300 * H + k, refunded_at: T0 + 300 * H + k, updated_at: T0 + 300 * H + k } }));
  const webhooks = [{ id: 'hook_1', type: 'webhook', attributes: { livemode: false, secret_key: 'whsk_should_not_be_stored', status: 'enabled', url: 'https://co.example/hooks/paymongo', events: ['payment.paid', 'payment.failed'], created_at: T0, updated_at: T0 } }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`) return { status: 401, json: { errors: [{ code: 'api_key_invalid', detail: 'API key sk_test_wrong is invalid.' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: 'rate_limit', detail: 'Too many requests.' }] } };
    const rows = { '/v1/payments': payments, '/v1/refunds': refunds, '/v1/webhooks': webhooks }[req.path];
    if (!rows) return { status: 404, json: { errors: [{ code: 'resource_not_found', detail: 'Not found.' }] } };
    const sorted = [...rows].sort((x, y) => y.attributes.created_at - x.attributes.created_at);
    const after = req.query.get('after');
    const start = after ? sorted.findIndex((r) => r.id === after) + 1 : 0;
    const limit = Number(req.query.get('limit') || 10);
    return { json: { data: sorted.slice(start, start + limit), has_more: start + limit < sorted.length } };
  };
  const advance = () => {
    payments.push(pay(231));
    payments[9].attributes.status = 'paid';
  };
  return { key: KEY, handler, advance };
};

module.exports = { createPaymongoApi, ORIGIN };
