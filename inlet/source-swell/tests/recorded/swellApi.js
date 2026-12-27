'use strict';
// Recorded Swell Backend API for the tests, written by hand in the shape of
// Swell's Backend API documentation (developers.swell.is/backend-api); NOT
// captured from a real store. Every name and amount in it is made up.
//
// HTTP Basic sign-in with store ID and secret key. Lists are { count, results,
// page, pages } with limit (1,000 at most), page, sort and where filters such
// as where[date_updated][$gte]. Errors are { error: { message } }.

const ORIGIN = 'https://api.swell.store';
const STORE = 'acme';
const KEY = 'sk_example_00000000000000000000000000';
const HOUR = 3600 * 1000;

const createSwellApi = () => {
  let calls = 0;
  const T0 = Date.now() - 50 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const id = (p, k) => `${p}${String(k).padStart(20, '0')}`;
  const ts = (k) => ({ date_created: iso(T0 + k * HOUR), date_updated: iso(T0 + (k + 1) * HOUR) });
  const data = {
    products: Array.from({ length: 3 }, (_, k) => ({ id: id('p', k), name: `Tee ${k}`, slug: `tee-${k}`, sku: `T${k}`, type: 'standard', active: true, price: 25, sale_price: null, sale: false, currency: 'USD', stock_tracking: true, stock_level: 10 - k, category_index: { id: [id('c', 1)] }, tags: [], ...ts(k) })),
    categories: [{ id: id('c', 1), name: 'Shirts', slug: 'shirts', parent_id: null, active: true, sorting: null, ...ts(0) }],
    accounts: [1, 2].map((k) => ({ id: id('a', k), email: `c${k}@example.com`, first_name: `C${k}`, last_name: 'Example', name: `C${k} Example`, type: 'individual', group: null, order_count: k, order_value: k * 25, balance: 0, currency: 'USD', email_optin: k === 1, ...ts(k) })),
    orders: Array.from({ length: 1002 }, (_, k) => ({ id: id('o', k), number: `${100000 + k}`, account_id: id('a', (k % 2) + 1), status: k === 0 ? 'canceled' : 'complete', paid: k !== 0, delivered: k > 1, canceled: k === 0, currency: 'USD', sub_total: 25, discount_total: 0, shipment_total: 5, tax_total: 2.5, grand_total: 32.5, payment_balance: 0, item_quantity: 1, coupon_code: null, items: [{ product_id: id('p', 0), quantity: 1, price: 25 }], billing: { card: { last4: '4242' } }, ...ts(k) })),
    subscriptions: [{ id: id('s', 1), account_id: id('a', 1), product_id: id('p', 2), variant_id: null, status: 'active', active: true, canceled: false, paid: true, price: 10, currency: 'USD', interval: 'monthly', interval_count: 1, quantity: 1, grand_total: 10, date_period_start: iso(T0), date_period_end: iso(T0 + 30 * 24 * HOUR), date_canceled: null, ...ts(3) }],
    payments: [{ id: id('y', 1), number: '1001', order_id: id('o', 1), account_id: id('a', 2), amount: 32.5, currency: 'USD', method: 'card', status: 'success', success: true, refunded: false, amount_refunded: 0, gateway: 'stripe', ...ts(4) }],
  };
  const auth = `Basic ${Buffer.from(`${STORE}:${KEY}`).toString('base64')}`;
  const handler = (req) => {
    if (req.headers.authorization !== auth) return { status: 401, json: { error: { message: 'Unauthorized' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { message: 'Too many requests' } } };
    const m = req.path.match(/^\/(\w+)$/);
    if (!m || !data[m[1]]) return { status: 404, json: { error: { message: 'Not found' } } };
    let all = data[m[1]];
    const since = req.query.get('where[date_updated][$gte]');
    if (since) all = all.filter((r) => r.date_updated >= since);
    if (req.query.get('sort') === 'date_updated asc') all = [...all].sort((a, b) => a.date_updated.localeCompare(b.date_updated));
    const limit = Math.min(Number(req.query.get('limit') || 15), 1000);
    const page = Number(req.query.get('page') || 1);
    return { json: { count: all.length, results: all.slice((page - 1) * limit, page * limit), page } };
  };
  const advance = () => {
    data.orders[1] = { ...data.orders[1], status: 'refunded', date_updated: iso(Date.now()) };
    data.accounts.push({ ...data.accounts[0], id: id('a', 3), email: 'c3@example.com', date_updated: iso(Date.now()) });
  };
  return { handler, store: STORE, key: KEY, advance };
};

module.exports = { createSwellApi, ORIGIN };
