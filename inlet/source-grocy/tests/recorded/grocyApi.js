'use strict';
// Recorded Grocy REST API for the tests, written by hand in the shape of
// Grocy's API documentation (the OpenAPI page at /api of every Grocy, and
// demo.grocy.info/api); NOT captured from a real server. Every name in it is
// made up. Older Grocy versions send numbers as text, so some fields here do.
//
// GROCY-API-KEY header. Every list is a plain array, not paged. Errors carry
// { error_message }; one 429.

const ORIGIN = 'https://grocy.example.com';
const KEY = 'grocy_recorded';
const DAY = 24 * 3600 * 1000;

const createGrocyApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * DAY;
  const ts = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  const groups = ['Dairy', 'Bakery', 'Fruit'].map((name, k) => ({ id: k + 1, name, description: null, active: 1, row_created_timestamp: ts(T0) }));
  const locations = [{ id: 1, name: 'Fridge', description: null, is_freezer: 0, active: 1, row_created_timestamp: ts(T0) }, { id: 2, name: 'Freezer', description: null, is_freezer: '1', active: '1', row_created_timestamp: ts(T0) }];
  const units = [{ id: 1, name: 'Piece', name_plural: 'Pieces', description: null, active: 1, row_created_timestamp: ts(T0) }, { id: 2, name: 'Pack', name_plural: 'Packs', description: null, active: 1, row_created_timestamp: ts(T0) }];
  const products = Array.from({ length: 24 }, (_, k) => ({ id: k + 1, name: `Product ${k + 1}`, description: '', product_group_id: (k % 3) + 1, active: k === 23 ? 0 : 1, location_id: (k % 2) + 1, shopping_location_id: null, qu_id_purchase: 2, qu_id_stock: 1, min_stock_amount: k % 4, default_best_before_days: 7, calories: '120', parent_product_id: null, row_created_timestamp: ts(T0 + k * DAY) }));
  const stock = products.slice(0, 15).map((p, k) => ({ product_id: p.id, amount: String(k + 1), amount_aggregated: String(k + 1), value: String((k + 1) * 1.5), best_before_date: day(Date.now() + k * DAY), amount_opened: '0', amount_opened_aggregated: '0', is_aggregated_amount: '0', due_type: 1, product: p }));
  const log = Array.from({ length: 40 }, (_, k) => ({ id: k + 1, product_id: (k % 15) + 1, amount: k % 4 === 3 ? -1 : 2, best_before_date: day(T0 + (k + 7) * DAY), purchased_date: day(T0 + k * DAY), used_date: null, spoiled: 0, stock_id: `s${k}`, transaction_type: k % 4 === 3 ? 'consume' : 'purchase', price: k % 4 === 3 ? null : 2.5, undone: 0, undone_timestamp: null, opened_date: null, location_id: 1, recipe_id: null, correlation_id: null, transaction_id: `t${k}`, user_id: 1, note: null, shopping_location_id: null, row_created_timestamp: ts(T0 + k * DAY) }));
  const shopping = Array.from({ length: 6 }, (_, k) => ({ id: k + 1, product_id: k + 16, note: null, amount: 1, shopping_list_id: 1, done: 0, qu_id: 1, row_created_timestamp: ts(T0) }));
  const chores = [{ id: 1, name: 'Vacuum', description: null, period_type: 'weekly', period_days: 7, period_interval: 1, track_date_only: 1, rollover: 0, assignment_type: 'no-assignment', next_execution_assigned_to_user_id: null, active: 1, row_created_timestamp: ts(T0) }];
  const objects = { products, product_groups: groups, locations, quantity_units: units, stock_log: log, shopping_list: shopping, chores };
  const handler = (req) => {
    if (req.headers['grocy-api-key'] !== KEY) return { status: 401, json: { error_message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error_message: 'Too many requests' } };
    if (req.path === '/api/system/info') return { json: { grocy_version: { Version: '4.2.0', ReleaseDate: '2024-04-25' }, php_version: '8.2', sqlite_version: '3.44' } };
    if (req.path === '/api/stock') return { json: stock };
    const m = req.path.match(/^\/api\/objects\/(\w+)$/);
    if (m && objects[m[1]]) return { json: objects[m[1]] };
    return { status: 400, json: { error_message: 'Entity does not exist or is not exposed' } };
  };
  const advance = () => {
    log.push({ ...log[0], id: 41, product_id: 1, amount: -1, transaction_type: 'consume', price: null, row_created_timestamp: ts(Date.now()) });
    stock[0] = { ...stock[0], amount: '0', amount_aggregated: '0' };
    shopping[0] = { ...shopping[0], done: '1' };
  };
  return { handler, key: KEY, advance };
};

module.exports = { createGrocyApi, ORIGIN };
