'use strict';
// Recorded Tremendous API for the tests, written by hand in the shape of
// Tremendous's API reference (developers.tremendous.com); NOT captured from a
// real organization. Every name and address in it is made up.
//
// Bearer key. Orders and rewards take limit (100 at most) and offset and
// answer { orders | rewards, total_count }; the other lists answer in one go.
// Errors are { errors: { message, payload } }; one 429.

const ORIGIN = 'https://www.tremendous.com';
const AUTH = 'Bearer PROD_recorded';
const HOUR = 3600 * 1000;

const createTremendousApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const order = (k) => ({ id: `ORD${k}`, external_id: `ext-${k}`, campaign_id: 'CMP1', status: k % 10 ? 'EXECUTED' : 'PENDING APPROVAL', channel: 'API', invoice_id: null, payment: { subtotal: 25, total: 25, fees: 0, discount: 0 }, created_at: iso(T0 + k * HOUR) });
  const reward = (k) => ({ id: `RWD${k}`, order_id: `ORD${k}`, value: { denomination: 25, currency_code: 'USD' }, recipient: { name: `Winner ${k}`, email: `winner${k}@example.com`, phone: null }, delivery: { method: 'EMAIL', status: k % 7 ? 'SUCCEEDED' : 'FAILED' }, products: ['OKMHM2X2OHYV'], custom_fields: [], created_at: iso(T0 + k * HOUR) });
  const orders = Array.from({ length: 210 }, (_, k) => order(k));
  const rewards = Array.from({ length: 210 }, (_, k) => reward(k));
  const campaigns = [{ id: 'CMP1', name: 'Survey thanks', description: 'For survey takers', products: ['OKMHM2X2OHYV'] }];
  const funding = [{ id: 'FS1', method: 'balance', type: 'COMMERCIAL', status: 'active', usage_permissions: ['ORDERS'], meta: { available_cents: 500000, pending_cents: 0 } }];
  const members = [{ id: 'MEM1', email: 'admin@example.com', name: 'Admin', role: 'ADMIN', status: 'REGISTERED', active: true, created_at: iso(T0), last_login_at: iso(T0 + HOUR) }];
  const page = (key, rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 10), 100);
    const off = Number(q.get('offset') || 0);
    return { json: { [key]: rows.slice(off, off + limit), total_count: rows.length } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { errors: { message: 'Unauthorized: invalid API key', payload: {} } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: { message: 'Too many requests', payload: {} } } };
    const q = req.query;
    if (req.path === '/api/v2/orders') return page('orders', orders, q);
    if (req.path === '/api/v2/rewards') return page('rewards', rewards, q);
    if (req.path === '/api/v2/campaigns') return { json: { campaigns } };
    if (req.path === '/api/v2/funding_sources') return { json: { funding_sources: funding } };
    if (req.path === '/api/v2/members') return { json: { members } };
    return { status: 404, json: { errors: { message: 'Not found', payload: {} } } };
  };
  return { handler, advance: () => { orders.unshift(order(210)); rewards.unshift(reward(210)); } };
};

module.exports = { createTremendousApi, ORIGIN };
