'use strict';
// Recorded Loyverse API v1.0 for the tests, written by hand in the shape of
// Loyverse's API documentation; NOT captured from a real account. Every
// receipt and customer in it is made up.
//
// Authorization: Bearer <token>. Lists take limit (250 at most) and cursor and
// answer { <things>: [...], cursor } with no cursor on the last page; errors
// are { errors: [{ code, details }] }.

const ORIGIN = 'https://api.loyverse.com';
const TOKEN = 'loyverse_recorded_token';
const T0 = Date.parse('2026-12-01T00:00:00Z');
const at = (m) => new Date(T0 + m * 60000).toISOString();

const createLoyverseApi = () => {
  let calls = 0;
  const mins = [];
  const receipt = (k, cancelled = false, upd = k * 10) => ({ receipt_number: `1-${1000 + k}`, note: null, receipt_type: k % 25 ? 'SALE' : 'REFUND', refund_for: k % 25 ? null : `1-${1000 + k - 1}`, order: null, created_at: at(k * 10), updated_at: at(upd), source: 'point of sale', receipt_date: at(k * 10), cancelled_at: cancelled ? at(upd) : null, total_money: 12.5 + k % 7, total_tax: 1.25, points_earned: 0, points_deducted: 0, points_balance: 0, customer_id: k % 4 ? null : 'cus-1', total_discount: 0, employee_id: 'emp-1', store_id: k % 2 ? 'st-1' : 'st-2', pos_device_id: 'pos-1', dining_option: 'Dine in', total_discounts: [], total_taxes: [{ id: 'tax-1', money_amount: 1.25 }], tip: 0, surcharge: 0, line_items: [{ id: `li-${k}`, item_name: 'Latte', quantity: 1, price: 4.5 }], payments: [{ payment_type_id: 'pt-1', name: 'Cash', type: 'CASH', money_amount: 12.5 + k % 7 }] });
  const receipts = Array.from({ length: 600 }, (_, i) => receipt(i + 1));
  const items = [1, 2, 3].map((k) => ({ id: `it-${k}`, handle: `item-${k}`, reference_id: null, item_name: ['Latte', 'Croissant', 'Tea'][k - 1], category_id: 'cat-1', track_stock: true, sold_by_weight: false, is_composite: false, use_production: false, primary_supplier_id: null, image_url: null, tax_ids: ['tax-1'], modifier_ids: [], variants: [{ variant_id: `va-${k}`, sku: `100${k}` }], components: [], created_at: at(1), updated_at: at(k), deleted_at: null }));
  const customers = [1, 2].map((k) => ({ id: `cus-${k}`, name: `Customer ${k}`, email: `customer${k}@example.com`, phone_number: null, city: 'Skopje', region: null, postal_code: '1000', country_code: 'MK', customer_code: null, note: null, first_visit: at(1), last_visit: at(5000), total_visits: 10 * k, total_spent: 120.5 * k, total_points: 0, created_at: at(1), updated_at: at(k), deleted_at: null }));
  const categories = [{ id: 'cat-1', name: 'Drinks', color: 'GREEN', created_at: at(0), deleted_at: null }];
  const stores = [1, 2].map((k) => ({ id: `st-${k}`, name: `Store ${k}`, address: 'Main St', city: 'Skopje', state: null, postal_code: '1000', country_code: 'MK', phone_number: null, description: null, created_at: at(0), updated_at: at(0), deleted_at: null }));
  const employees = [{ id: 'emp-1', name: 'Owner', email: 'owner@example.com', phone_number: null, stores: ['st-1', 'st-2'], is_owner: true, created_at: at(0), updated_at: at(0), deleted_at: null }];
  const inventory = items.flatMap((it, i) => stores.map((s) => ({ variant_id: `va-${i + 1}`, store_id: s.id, in_stock: 20, updated_at: at(3) })));
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: [{ code: 'UNAUTHORIZED', details: 'The access token is invalid' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: 'RATE_LIMITED', details: 'Too many requests' }] } };
    const limit = Math.min(Number(req.query.get('limit') || 50), 250);
    const from = req.query.get('cursor') ? Number(Buffer.from(req.query.get('cursor'), 'base64').toString()) : 0;
    const list = (rows, field) => {
      const min = req.query.get('updated_at_min'); if (field === 'receipts' && !req.query.get('cursor')) mins.push(min);
      const kept = rows.filter((r) => !min || Date.parse(r.updated_at) >= Date.parse(min));
      const out = { [field]: kept.slice(from, from + limit) };
      if (from + limit < kept.length) out.cursor = Buffer.from(String(from + limit)).toString('base64');
      return { json: out };
    };
    switch (req.path) {
      case '/v1.0/merchant/': return { json: { id: 'm-1', business_name: 'Corner Cafe', email: 'owner@example.com', country: 'MK', currency: { code: 'MKD', decimal_places: 2 }, created_at: at(0) } };
      case '/v1.0/receipts': return list([...receipts].reverse(), 'receipts');
      case '/v1.0/items': return list(items, 'items');
      case '/v1.0/customers': return list(customers, 'customers');
      case '/v1.0/categories': return { json: { categories } };
      case '/v1.0/stores': return { json: { stores } };
      case '/v1.0/employees': return { json: { employees } };
      case '/v1.0/inventory': return list(inventory.map((r) => ({ ...r })), 'inventory_levels');
      default: return { status: 404, json: { errors: [{ code: 'NOT_FOUND', details: 'Not found' }] } };
    }
  };
  const advance = () => { receipts[9] = receipt(10, true, 9000); receipts.push(receipt(601, false, 9001)); inventory[0].in_stock = 19; };
  return { handler, token: TOKEN, advance, mins };
};

module.exports = { createLoyverseApi, ORIGIN };
