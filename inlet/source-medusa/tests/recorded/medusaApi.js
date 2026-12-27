'use strict';
// Recorded Medusa v2 Admin API for the tests, written by hand in the shape of
// the Medusa Admin API reference (docs.medusajs.com/api/admin); NOT captured
// from a real store. Every name and amount in it is made up.
//
// Secret API key with basic auth (the key as the user name) on
// <backend>/admin. Lists take offset, limit, order and filters such as
// updated_at[$gte], and answer { <name>: [...], count, offset, limit }.
// Errors are { type, message }; one 429.

const ORIGIN = 'https://api.shop.example.com';
const KEY = 'sk_medusa_recorded';
const DAY = 24 * 3600000;

const createMedusaApi = () => {
  let calls = 0;
  const base = Date.parse('2026-03-01T10:00:00Z');
  const iso = (t) => new Date(t).toISOString();
  const products = [];
  const orders = [];
  const addProduct = (k, t) => products.push({ id: `prod_${k}`, title: `Shirt ${k}`, handle: `shirt-${k}`, subtitle: null, description: 'Cotton', status: k % 10 ? 'published' : 'draft', is_giftcard: false, discountable: true, thumbnail: null, collection_id: 'pcol_1', type_id: null, weight: 200, origin_country: 'mk', variants: [{ id: `variant_${k}a` }, { id: `variant_${k}b` }], metadata: null, created_at: iso(base), updated_at: iso(t), deleted_at: null });
  const addOrder = (k, t) => orders.push({ id: `order_${k}`, display_id: k + 1, status: 'pending', email: 'ana@acme.example', currency_code: 'eur', total: 25.5, subtotal: 25.5, tax_total: 0, shipping_total: 0, discount_total: 0, payment_status: 'captured', fulfillment_status: 'not_fulfilled', customer_id: 'cus_1', region_id: 'reg_1', sales_channel_id: 'sc_1', canceled_at: null, metadata: null, created_at: iso(t), updated_at: iso(t), deleted_at: null });
  for (let k = 0; k < 120; k += 1) addProduct(k, base + k * DAY);
  for (let k = 0; k < 30; k += 1) addOrder(k, base + k * DAY);
  const lists = {
    customers: [{ id: 'cus_1', email: 'ana@acme.example', first_name: 'Ana', last_name: 'Petrova', company_name: null, phone: null, has_account: true, metadata: null, created_at: iso(base), updated_at: iso(base), deleted_at: null }],
    regions: [{ id: 'reg_1', name: 'Europe', currency_code: 'eur', automatic_taxes: true, countries: [{ iso_2: 'mk' }, { iso_2: 'de' }], metadata: null, created_at: iso(base), updated_at: iso(base), deleted_at: null }],
    'product-categories': [{ id: 'pcat_1', name: 'Shirts', handle: 'shirts', description: '', is_active: true, is_internal: false, rank: 0, parent_category_id: null, metadata: null, created_at: iso(base), updated_at: iso(base), deleted_at: null }],
  };
  const page = (req, key, all) => {
    const offset = Number(req.query.get('offset') || 0);
    const limit = Number(req.query.get('limit') || 50);
    let rows = all;
    const from = req.query.get('updated_at[$gte]');
    if (from) rows = rows.filter((r) => Date.parse(r.updated_at) >= Date.parse(from));
    if (req.query.get('order') === 'updated_at') rows = [...rows].sort((a, b) => Date.parse(a.updated_at) - Date.parse(b.updated_at));
    return { json: { [key]: rows.slice(offset, offset + limit), count: rows.length, offset, limit } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`) return { status: 401, json: { type: 'unauthorized', message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { type: 'too_many_requests', message: 'Too many requests' } };
    if (req.path === '/admin/products') return page(req, 'products', products);
    if (req.path === '/admin/orders') return page(req, 'orders', orders);
    const m = req.path.match(/^\/admin\/([\w-]+)$/);
    if (m && lists[m[1]]) return page(req, m[1].replace('-', '_'), lists[m[1]]);
    return { status: 404, json: { type: 'not_found', message: 'Route not found' } };
  };
  // A product is edited and a new order comes in.
  return { key: KEY, handler, advance: () => { products[3].title = 'Shirt 3 (sale)'; products[3].updated_at = '2026-12-20T10:00:00.000Z'; addOrder(30, Date.parse('2026-12-21T10:00:00Z')); } };
};

module.exports = { createMedusaApi, ORIGIN };
