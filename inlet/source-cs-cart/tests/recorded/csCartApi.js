'use strict';
// Recorded CS-Cart answers for the tests, written by hand in the shape of
// CS-Cart's REST API documentation (docs.cs-cart.com, REST API); NOT captured
// from a real store. Every name in it is made up.
//
// Basic auth with the admin email and API key. Lists answer
// { <entity>: [...], params: { page, items_per_page, total_items } } and page
// with page and items_per_page. Ids and times come as text (Unix seconds),
// as the documentation shows. Errors are { message }; one 429 on the way.

const ORIGIN = 'https://shop.example.com';
const EMAIL = 'admin@shop.example.com';
const KEY = 'cscart_recorded_key';
const T0 = Date.UTC(2026, 0, 1) / 1000;
const H = 3600;
const s = (n) => String(n);

const createCsCartApi = () => {
  let calls = 0;
  const products = [];
  for (let k = 1; k <= 240; k += 1) products.push({ product_id: s(k), product: `Lamp ${k}`, product_code: `L${k}`, product_type: 'P', status: k % 8 ? 'A' : 'D', company_id: '1', list_price: '30.00', amount: s(k % 20), weight: '1.200', timestamp: s(T0 - k * 24 * H), updated_timestamp: s(T0 - k * H), price: '25.000000', category_ids: [1 + (k % 10)], main_category: 1 + (k % 10), seo_name: `lamp-${k}` });
  const orders = [];
  for (let k = 1; k <= 150; k += 1) orders.push({ order_id: s(700 + k), issuer_id: null, user_id: s(k % 30 + 1), is_parent_order: 'N', parent_order_id: '0', company_id: '1', timestamp: s(T0 - k * H), firstname: 'Ana', lastname: 'Diaz', email: `buyer${k}@co.example`, company: '', phone: '+1 555 0100', status: k % 5 ? 'C' : 'O', total: '55.00' });
  const users = [];
  for (let k = 1; k <= 30; k += 1) users.push({ user_id: s(k), user_login: `user_${k}`, is_root: k === 1 ? 'Y' : 'N', timestamp: s(T0 - k * 24 * H), user_type: k === 1 ? 'A' : 'C', status: 'A', firstname: 'Ana', lastname: `Diaz ${k}`, email: `user${k}@co.example`, company: '', company_id: '0', last_login: k % 3 ? s(T0 - k * H) : '0' });
  const categories = [];
  for (let k = 1; k <= 11; k += 1) categories.push({ category_id: s(k), parent_id: k > 5 ? '1' : '0', id_path: k > 5 ? `1/${k}` : s(k), category: `Category ${k}`, position: s(k * 10), status: 'A', product_count: s(20), seo_name: `category-${k}`, company_id: '1', timestamp: s(T0 - 500 * 24 * H) });
  const page = (name, rows, q) => {
    const per = Number(q.get('items_per_page') || 10);
    const n = Number(q.get('page') || 1);
    return { json: { [name]: rows.slice((n - 1) * per, n * per), params: { page: n, items_per_page: per, total_items: s(rows.length) } } };
  };
  const handler = (req) => {
    const want = `Basic ${Buffer.from(`${EMAIL}:${KEY}`).toString('base64')}`;
    if (req.headers.authorization !== want) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const lists = { products, orders, users, categories };
    const name = req.path.replace('/api/2.0/', '');
    if (req.path.startsWith('/api/2.0/') && lists[name]) return page(name, lists[name], req.query);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => {
    orders.unshift({ ...orders[0], order_id: '999', timestamp: s(T0 + H), status: 'P' });
    orders[1].status = 'C';
    products[0].amount = '0';
  };
  return { email: EMAIL, key: KEY, handler, advance };
};

module.exports = { createCsCartApi, ORIGIN };
