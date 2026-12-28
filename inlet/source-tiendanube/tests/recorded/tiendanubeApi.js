'use strict';
// Recorded Tiendanube (Nuvemshop) answers for the tests, written by hand in
// the shape of Tiendanube's API documentation (tiendanube.github.io/api-documentation);
// NOT captured from a real store. Every name in it is made up.
//
// The token goes in the Authentication header as "bearer <token>", with a
// User-Agent. Lists are bare arrays paged with page and per_page and a Link
// header; updated_at_min filters (kept, inclusive). Errors are
// { code, message, description }; one 429 on the way.

const ORIGIN = 'https://api.tiendanube.com';
const STORE = '123456';
const TOKEN = 'tn_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const D = 24 * H;
const ts = (t) => new Date(t).toISOString().replace('.000Z', '+0000');

const createTiendanubeApi = () => {
  let calls = 0;
  const lang = (s) => ({ es: s, pt: `${s} (pt)` });
  const products = [];
  for (let k = 1; k <= 250; k += 1) products.push({ id: k, name: lang(`Producto ${k}`), description: lang('<p>Lindo</p>'), handle: lang(`producto-${k}`), published: true, free_shipping: k % 2 === 0, requires_shipping: true, canonical_url: `https://tienda.example/productos/producto-${k}/`, brand: 'Marca', tags: 'nuevo,oferta', categories: [{ id: 1 + (k % 12), name: lang('Cat') }], variants: [{ id: 1000 + k, price: '19.90', stock: 3 }], images: [], created_at: ts(T0 - k * D - H), updated_at: ts(T0 - k * D) });
  const orders = [];
  for (let k = 1; k <= 230; k += 1) orders.push({ id: 5000 + k, number: 100 + k, token: `tok${k}`, store_id: STORE, contact_email: `cliente${k}@co.example`, contact_name: 'Ana Gómez', customer: { id: 70 + (k % 60) + 1, name: 'Ana Gómez' }, status: k % 10 ? 'open' : 'cancelled', payment_status: 'paid', shipping_status: 'unpacked', currency: 'ARS', language: 'es', gateway: 'mercadopago', subtotal: '100.00', discount: '0.00', shipping_cost_customer: '10.00', total: '110.00', total_usd: '0.12', products: [{ product_id: 1, quantity: 1 }], shipping_address: { city: 'Rosario' }, created_at: ts(T0 - k * H), updated_at: ts(T0 - k * H + 60000), paid_at: ts(T0 - k * H + 30000), closed_at: null, cancelled_at: k % 10 ? null : ts(T0 - k * H + 50000), completed_at: { date: '2026-01-01 00:00:00.000000', timezone_type: 3, timezone: 'UTC' } });
  const customers = [];
  for (let k = 1; k <= 60; k += 1) customers.push({ id: 70 + k, name: `Cliente ${k}`, email: `cliente${k}@co.example`, phone: '+54 11 5555 0000', identification: null, note: null, total_spent: '220.00', total_spent_currency: 'ARS', last_order_id: 5000 + k, active: true, accepts_marketing: k % 2 === 0, default_address: { city: 'Rosario' }, created_at: ts(T0 - k * D - H), updated_at: ts(T0 - k * D) });
  const categories = [];
  for (let k = 1; k <= 12; k += 1) categories.push({ id: k, name: lang(`Categoría ${k}`), handle: lang(`categoria-${k}`), parent: k > 6 ? 1 : 0, subcategories: [], created_at: ts(T0 - 400 * D), updated_at: ts(T0 - 300 * D) });
  const coupons = [];
  for (let k = 1; k <= 5; k += 1) coupons.push({ id: 900 + k, code: `PROMO${k}`, type: 'percentage', value: '10.00', valid: k !== 5, used: k, max_uses: 100, start_date: '2025-12-01', end_date: null, min_price: '0.00', created_at: ts(T0 - 30 * D), updated_at: ts(T0 - 20 * D) });
  const list = (req, rows) => {
    const per = Number(req.query.get('per_page') || 30);
    const n = Number(req.query.get('page') || 1);
    const min = req.query.get('updated_at_min');
    if (min && Number.isNaN(Date.parse(min))) return { status: 422, json: { code: 422, message: 'Unprocessable Entity', description: 'Bad updated_at_min' } };
    const kept = rows.filter((r) => !min || Date.parse(r.updated_at) >= Date.parse(min));
    const last = Math.max(1, Math.ceil(kept.length / per));
    if (n > last) return { status: 404, json: { code: 404, message: 'Not Found', description: `Last page is ${last}` } };
    const headers = {};
    if (n < last) {
      const next = new URLSearchParams(req.query);
      next.set('page', String(n + 1));
      headers.link = `<${ORIGIN}${req.path}?${next}>; rel="next", <${ORIGIN}${req.path}?page=${last}>; rel="last"`;
    }
    return { headers, json: kept.slice((n - 1) * per, n * per) };
  };
  const handler = (req) => {
    if (req.headers.authentication !== `bearer ${TOKEN}`) return { status: 401, json: { code: 401, message: 'Unauthorized', description: 'Invalid access token' } };
    if (!req.headers['user-agent']) return { status: 400, json: { code: 400, message: 'Bad Request', description: 'User-Agent missing' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 429, message: 'Too Many Requests', description: 'Slow down' } };
    const base = `/v1/${STORE}`;
    if (req.path === `${base}/store`) return { json: { id: Number(STORE), name: { es: 'Tienda Ana' }, original_domain: 'tienda-ana.mitiendanube.com' } };
    const rows = { products, orders, customers, categories, coupons }[req.path.slice(base.length + 1)];
    if (req.path.startsWith(`${base}/`) && rows) return list(req, rows);
    return { status: 404, json: { code: 404, message: 'Not Found', description: 'No such path' } };
  };
  const advance = () => {
    products[4].updated_at = ts(T0 + D);
    products[4].published = false;
    orders.push({ ...orders[0], id: 5999, number: 999, created_at: ts(T0 + H), updated_at: ts(T0 + H), cancelled_at: null });
  };
  return { key: TOKEN, store: STORE, handler, advance };
};

module.exports = { createTiendanubeApi, ORIGIN };
