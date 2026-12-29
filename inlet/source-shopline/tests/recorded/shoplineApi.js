'use strict';
// Recorded SHOPLINE Admin API answers for the tests, written by hand in the
// shape of SHOPLINE's REST Admin API documentation (developer.shopline.com);
// NOT captured from a real store. Every name in it is made up.
//
// A bearer token; the version is in the path. Lists answer { <entity>: [...] }
// and page with limit and a page_info cursor in the link header
// (rel="next"); with page_info only limit is kept, as documented. Orders and
// customers take updated_at_min (kept). Errors are { errors }; one 429.

const ORIGIN = 'https://acme.myshopline.com';
const TOKEN = 'sl_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');

const createShoplineApi = () => {
  let calls = 0;
  const orders = [];
  for (let k = 1; k <= 230; k += 1) orders.push({ id: `2100${k}`, name: `#${1000 + k}`, email: `buyer${k}@co.example`, customer: { id: `4200${1 + (k % 50)}` }, financial_status: k % 9 ? 'paid' : 'refunded', fulfillment_status: k % 3 ? 'fulfilled' : null, currency: 'USD', current_total_price: '49.90', current_subtotal_price: '44.90', total_tax: '0.00', total_discounts: '0.00', tags: '', note: null, line_items: [{ title: 'Tee', quantity: 1 }], shipping_address: { city: 'Taipei' }, order_at: iso(T0 - (300 - k) * H), created_at: iso(T0 - (300 - k) * H), updated_at: iso(T0 - (300 - k) * H + 60000), cancelled_at: null });
  const customers = [];
  for (let k = 1; k <= 50; k += 1) customers.push({ id: `4200${k}`, email: `buyer${k}@co.example`, first_name: 'Ana', last_name: `Lin ${k}`, phone: null, state: 3, orders_count: 4, total_spent: '199.60', tags: 'vip', created_at: iso(T0 - (500 - k) * H), updated_at: iso(T0 - (100 - k) * H) });
  const products = [];
  for (let k = 1; k <= 30; k += 1) products.push({ id: `1600${k}`, title: `Tee ${k}`, handle: `tee-${k}`, status: k % 10 ? 'active' : 'archived', vendor: null, tags: 'Hot Sale', variants: [{ sku: `T${k}`, price: '49.90', inventory_quantity: 5 }], images: [], published_at: iso(T0 - 600 * H), created_at: iso(T0 - 700 * H), updated_at: iso(T0 - 600 * H) });
  const cursors = new Map();
  const list = (req, key, rows, filter) => {
    let q = req.query;
    let from = 0;
    const info = q.get('page_info');
    if (info) {
      const c = cursors.get(info);
      if (!c) return { status: 400, json: { errors: 'page_info is not valid' } };
      ({ q, from } = c);
      q = new URLSearchParams(q);
      if (req.query.get('limit')) q.set('limit', req.query.get('limit'));
    }
    const min = filter ? q.get('updated_at_min') : null;
    if (min && Number.isNaN(Date.parse(min))) return { status: 400, json: { errors: 'updated_at_min is not valid' } };
    const kept = rows.filter((r) => !min || Date.parse(r.updated_at) >= Date.parse(min));
    const limit = Number(q.get('limit') || 50);
    const headers = {};
    if (from + limit < kept.length) {
      const token = Buffer.from(`${key}:${from + limit}:${cursors.size}`).toString('base64url');
      cursors.set(token, { q: q.toString(), from: from + limit });
      headers.link = `<${ORIGIN}${req.path}?limit=${limit}&page_info=${token}>; rel="next"`;
    }
    return { headers, json: { [key]: kept.slice(from, from + limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: '[API] Invalid API key or access token (unrecognized login or wrong password)' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: 'Too many requests' } };
    const base = '/admin/openapi/v20260901';
    if (req.path === `${base}/orders.json`) {
      if (req.query.get('page_info') === null && (req.query.get('status') !== 'any' || req.query.get('fulfillment_status') !== 'any')) return { json: { orders: [] } };
      return list(req, 'orders', orders, true);
    }
    if (req.path === `${base}/v2/customers.json`) return list(req, 'customers', customers, true);
    if (req.path === `${base}/products/products.json`) return list(req, 'products', products, false);
    return { status: 404, json: { errors: 'Not Found' } };
  };
  const advance = () => {
    orders[0].financial_status = 'refunded';
    orders[0].updated_at = iso(T0 + H);
    customers.push({ ...customers[0], id: '42999', email: 'new@co.example', updated_at: iso(T0 + 2 * H) });
  };
  return { key: TOKEN, handler, advance };
};

module.exports = { createShoplineApi, ORIGIN };
