'use strict';
// Recorded Jumpseller answers for the tests, written by hand in the shape of
// Jumpseller's API documentation (jumpseller.com/support/api); NOT captured
// from a real store. Every name in it is made up.
//
// The login and authtoken go as query parameters. Lists are arrays of
// wrapped records ({ "product": {...} }) paged with page (from 1) and limit.
// Errors are { message }; one 429 on the way.

const ORIGIN = 'https://api.jumpseller.com';
const LOGIN = 'tienda-ana';
const TOKEN = 'js_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createJumpsellerApi = () => {
  let calls = 0;
  const products = [];
  for (let k = 1; k <= 130; k += 1) products.push({ product: { id: k, name: `Polera ${k}`, page_title: null, description: '<p>Algodón</p>', type: 'physical', status: k % 9 ? 'available' : 'not-available', price: 9990.0, discount: 0.0, weight: 0.3, stock: k, stock_unlimited: false, sku: `POL-${k}`, brand: 'Ana', barcode: null, featured: k === 1, permalink: `polera-${k}`, categories: [{ id: 1 }], images: [], variants: [], created_at: iso(T0 - k * H * 24), updated_at: iso(T0 - k * H) } });
  const orders = [];
  for (let k = 1; k <= 210; k += 1) orders.push({ order: { id: 9000 + k, status: k % 7 ? 'Paid' : 'Canceled', currency: 'CLP', subtotal: 9990.0, tax: 0.0, shipping: 3000.0, discount: 0.0, total: 12990.0, payment_method_name: 'Webpay', shipping_method_name: 'Retiro', customer: { id: 300 + (k % 40) + 1, email: `cliente${k}@co.example`, fullname: 'Ana Rojas' }, products: [{ id: 1, qty: 1 }], shipping_address: { city: 'Santiago' }, created_at: iso(T0 - k * H), completed_at: iso(T0 - k * H + 60000) } });
  const customers = [];
  for (let k = 1; k <= 40; k += 1) customers.push({ customer: { id: 300 + k, email: `cliente${k}@co.example`, fullname: `Cliente ${k}`, phone: null, status: 'approved', accepts_marketing: k % 2 === 0, customer_category: [], shipping_address: {}, billing_address: {} } });
  const categories = [];
  for (let k = 1; k <= 8; k += 1) categories.push({ category: { id: k, name: `Categoría ${k}`, parent_id: k > 4 ? 1 : null, permalink: `categoria-${k}` } });
  const page = (rows, q) => {
    const per = Math.min(Number(q.get('limit') || 50), 200);
    const n = Number(q.get('page') || 1);
    return { json: rows.slice((n - 1) * per, n * per) };
  };
  const handler = (req) => {
    if (req.query.get('authtoken') !== TOKEN || req.query.get('login') !== LOGIN) return { status: 401, json: { message: 'Unauthorized: login or authtoken not valid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/v1/store/info.json') return { json: { store: { name: 'Tienda Ana', code: LOGIN, currency: 'CLP' } } };
    const rows = { '/v1/products.json': products, '/v1/orders.json': orders, '/v1/customers.json': customers, '/v1/categories.json': categories }[req.path];
    if (rows) return page(rows, req.query);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => {
    orders.unshift({ order: { ...orders[0].order, id: 9999, status: 'Pending Payment', created_at: iso(T0 + H) } });
    orders[1].order.status = 'Shipped';
    products[0].product.stock = 0;
  };
  return { login: LOGIN, key: TOKEN, handler, advance };
};

module.exports = { createJumpsellerApi, ORIGIN };
