'use strict';
// Recorded Sellix answers for the tests, written by hand in the shape of
// Sellix's API documentation (docs.sellix.io); NOT captured from a real store.
// Every name in it is made up.
//
// The key is a bearer token; X-Sellix-Merchant picks a store. Lists answer
// { status, data: { <entity>: [...] }, error, message, env } and page with
// page and limit. Times are Unix seconds. One 429 on the way.

const ORIGIN = 'https://dev.sellix.io';
const KEY = 'sellix_recorded_key';
const T0 = Date.UTC(2026, 0, 1) / 1000;
const H = 3600;

const createSellixApi = () => {
  let calls = 0;
  const orders = [];
  for (let k = 1; k <= 260; k += 1) orders.push({ id: k, uniqid: `ord-${k}`, type: 'PRODUCT', subtype: null, status: k % 6 ? 'COMPLETED' : 'VOIDED', total: 9.99, total_display: 9.99, currency: 'USD', exchange_rate: 1, gateway: 'STRIPE', quantity: 1, product_id: `prd-${1 + (k % 20)}`, product_title: 'E-book', product_type: 'file', customer_email: `buyer${k}@co.example`, customer_id: `cst-${1 + (k % 50)}`, coupon_id: null, country: 'DE', shop_id: 42, created_at: T0 - (300 - k) * H, updated_at: T0 - (300 - k) * H + 60 });
  const products = [];
  for (let k = 1; k <= 20; k += 1) products.push({ id: 100 + k, uniqid: `prd-${k}`, title: `E-book ${k}`, type: 'file', subtype: null, price: 9.99, price_display: 9.99, currency: 'USD', stock: -1, unlisted: 0, private: false, on_hold: 0, gateways: ['STRIPE', 'PAYPAL'], shop_id: 42, created_at: T0 - 900 * H, updated_at: T0 - 400 * H });
  const customers = [];
  for (let k = 1; k <= 50; k += 1) customers.push({ id: `cst-${k}`, email: `buyer${k}@co.example`, name: 'Ana', surname: `Weber ${k}`, phone: null, country: 'DE', city: 'Berlin', state: null, postal_code: '10115', street_address: 'Hauptstr. 1', created_at: T0 - 800 * H });
  const coupons = [];
  for (let k = 1; k <= 4; k += 1) coupons.push({ id: 500 + k, uniqid: `cpn-${k}`, code: `SAVE${k}`, type: 'PERCENTAGE', use_type: 'ANY', discount: 10, used: k, max_uses: -1, expire_at: null, shop_id: 42, created_at: T0 - 100 * H, updated_at: T0 - 90 * H });
  const ok = (name, rows, q) => {
    const per = Number(q.get('limit') || 25);
    const n = Number(q.get('page') || 1);
    return { json: { status: 200, data: { [name]: rows.slice((n - 1) * per, n * per) }, error: null, message: null, env: 'production' } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { status: 401, data: null, error: 'Unauthorized', message: null, env: 'production' } };
    if (req.headers['x-sellix-merchant'] !== undefined && req.headers['x-sellix-merchant'] !== 'ana-ebooks') return { status: 404, json: { status: 404, error: 'Shop not found' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, error: 'Too many requests' } };
    const lists = { '/v1/orders': ['orders', orders], '/v1/products': ['products', products], '/v1/customers': ['customers', customers], '/v1/coupons': ['coupons', coupons] };
    if (lists[req.path]) return ok(...lists[req.path], req.query);
    return { status: 404, json: { status: 404, error: 'Not found' } };
  };
  const advance = () => {
    orders.push({ ...orders[0], id: 999, uniqid: 'ord-999', created_at: T0 + H, updated_at: T0 + H });
    orders[0].status = 'REFUNDED';
    coupons[0].used = 50;
  };
  return { key: KEY, handler, advance };
};

module.exports = { createSellixApi, ORIGIN };
