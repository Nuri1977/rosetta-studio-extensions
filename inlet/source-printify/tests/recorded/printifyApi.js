'use strict';
// Recorded Printify API for the tests, written by hand in the shape of
// Printify's API reference (developers.printify.com); NOT captured from a
// real account. Every name in it is made up.
//
// Personal access token (Authorization: Bearer <token>) on
// https://api.printify.com/v1. Shops answer a plain list; products and orders
// answer { current_page, data, next_page_url, last_page, per_page, total }
// and take page and limit. Errors are { code, message }; one 429.

const ORIGIN = 'https://api.printify.com';
const KEY = 'printify_recorded_token';

const createPrintifyApi = () => {
  let calls = 0;
  const shops = [{ id: 1201, title: 'Tea Shirts', sales_channel: 'etsy' }, { id: 1202, title: 'Mugs', sales_channel: 'custom_integration' }, { id: 1299, title: 'Old shop', sales_channel: 'shopify' }];
  const products = { 1201: [], 1202: [], 1299: [] };
  const addProduct = (k) => products[1201].push({ id: `5d39b411749d0a000f30e${String(k).padStart(3, '0')}`, title: `Shirt ${k}`, description: 'Soft tee', tags: ['tee'], visible: k % 2 === 0, is_locked: false, blueprint_id: 6, print_provider_id: 29, shop_id: 1201, variants: [{ id: 17887, price: 2400, is_enabled: true }], images: [], created_at: '2026-01-25 13:40:41+00:00', updated_at: '2026-02-25 13:40:59+00:00' });
  for (let k = 0; k < 120; k += 1) addProduct(k);
  const orders = { 1201: [{ id: '5a96f649b2439217d070f507', address_to: { first_name: 'Ada', country: 'US' }, line_items: [{ product_id: '5d39b411749d0a000f30e000', quantity: 1 }], metadata: { order_type: 'external', shop_order_id: 1001 }, total_price: 2400, total_shipping: 400, total_tax: 0, status: 'pending', shipping_method: 1, created_at: '2026-02-01 09:00:00+00:00' }], 1202: [], 1299: [] };
  const paged = (req, base, list) => {
    const limit = Number(req.query.get('limit') || 10);
    const p = Number(req.query.get('page') || 1);
    const last = Math.max(1, Math.ceil(list.length / limit));
    return { json: { current_page: p, data: list.slice((p - 1) * limit, p * limit), per_page: limit, last_page: last, total: list.length, next_page_url: p < last ? `/v1/${base}?page=${p + 1}&limit=${limit}` : null, prev_page_url: null } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { code: 401, message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 429, message: 'Too Many Attempts.' } };
    if (req.path === '/v1/shops.json') return { json: shops };
    let m = req.path.match(/^\/v1\/shops\/(\d+)\/products\.json$/);
    if (m && products[m[1]]) return paged(req, `shops/${m[1]}/products.json`, products[m[1]]);
    m = req.path.match(/^\/v1\/shops\/(\d+)\/orders\.json$/);
    if (m && orders[m[1]]) return paged(req, `shops/${m[1]}/orders.json`, orders[m[1]]);
    return { status: 404, json: { code: 404, message: 'Not found.' } };
  };
  return { key: KEY, handler, advance: () => addProduct(120) };
};

module.exports = { createPrintifyApi, ORIGIN };
