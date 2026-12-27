'use strict';
// Recorded Veeqo API for the tests, written by hand in the shape of Veeqo's
// API documentation (developers.veeqo.com); NOT captured from a real account.
// Every name and address in it is made up.
//
// x-api-key header. Lists are bare arrays paged with page and page_size (100
// at most); orders and products take updated_at_min. Errors are
// { error_messages }; one 429.

const ORIGIN = 'https://api.veeqo.com';
const KEY = 'vq_recorded';
const HOUR = 3600 * 1000;

const createVeeqoApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const order = (k, t = T0 + k * HOUR) => ({ id: k, number: `#${1000 + k}`, status: k % 6 === 0 ? 'shipped' : 'awaiting_fulfillment', channel: { id: 1, name: 'Web shop' }, customer: { id: 1 + (k % 3), email: 'not-read@example.com' }, currency_code: 'EUR', subtotal_price: 40, total_tax: 8, delivery_cost: 5, total_discounts: 0, total_price: 53, delivery_method: { id: 2, name: 'Standard' }, line_items: [{ id: k * 10, quantity: 2, price_per_unit: 20, sellable: { id: 11, sku_code: 'MUG-1' } }], tags: [], deliver_to: { address1: 'not-read' }, created_at: iso(t), updated_at: iso(t), cancelled_at: null });
  const orders = Array.from({ length: 140 }, (_, k) => order(k + 1));
  const products = [{ id: 1, title: 'Mug', description: 'A mug', brand: 'Example', estimated_delivery: 3, total_quantity_sold: 280, sellables: [{ id: 11, sku_code: 'MUG-1', price: 20 }], created_at: iso(T0), updated_at: iso(T0), deleted_at: null }];
  const customers = [1, 2, 3].map((k) => ({ id: k, email: `buyer${k}@example.com`, full_name: `Buyer ${k}`, customer_type: 'retail', phone: '+38970000000', created_at: iso(T0), updated_at: iso(T0) }));
  const warehouses = [{ id: 1, name: 'Main', city: 'Skopje', country: 'MK', inventory_type_code: 'fifo', default_min_reorder: 5, created_at: iso(T0), updated_at: iso(T0) }];
  const channels = [{ id: 1, name: 'Web shop', type_code: 'direct', state: 'active', currency_code: 'EUR', url: 'https://shop.example.com', created_at: iso(T0), updated_at: iso(T0) }, { id: 2, name: 'Phone', type_code: 'direct', state: 'disabled', currency_code: 'EUR', created_at: iso(T0), updated_at: iso(T0) }];
  const suppliers = [{ id: 1, name: 'Mugs Ltd', email: 'sales@example.com', currency_code: 'EUR', created_at: iso(T0), updated_at: iso(T0) }];
  const page = (all, req) => {
    const min = req.query.get('updated_at_min');
    const rows = min ? all.filter((r) => r.updated_at >= new Date(min).toISOString()) : all;
    const p = Number(req.query.get('page') || 1);
    const size = Math.min(Number(req.query.get('page_size') || 12), 100);
    return { headers: { 'x-total-count': String(rows.length) }, json: rows.slice((p - 1) * size, p * size) };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { error_messages: 'Unauthorised' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error_messages: 'Rate limit exceeded' } };
    if (req.path === '/current_company') return { json: { id: 7, name: 'Example Shop' } };
    const all = { '/orders': orders, '/products': products, '/customers': customers, '/warehouses': warehouses, '/channels': channels, '/suppliers': suppliers }[req.path];
    if (all) return page(all, req);
    return { status: 404, json: { error_messages: 'Not found' } };
  };
  const advance = () => { orders[0] = { ...orders[0], status: 'shipped', updated_at: iso(Date.now()) }; orders.push(order(141, Date.now())); };
  return { handler, key: KEY, advance };
};

module.exports = { createVeeqoApi, ORIGIN };
