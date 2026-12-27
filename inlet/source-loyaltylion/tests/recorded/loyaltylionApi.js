'use strict';
// Recorded LoyaltyLion API for the tests, written by hand in the shape of
// LoyaltyLion's API v2 reference (developers.loyaltylion.com); NOT captured
// from a real program. Every name in it is made up.
//
// Bearer program API key on https://api.loyaltylion.com/v2. Lists answer
// { <resource>: [...], cursor: { prev, next } } and take limit (500 at most)
// and cursor; customers take updated_at_min, sort_field and sort_direction,
// activities and transactions created_at_min. Errors are { error }; one 429.

const ORIGIN = 'https://api.loyaltylion.com';
const KEY = 'loyaltylion_recorded_key';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();

const createLoyaltyLionApi = () => {
  let calls = 0;
  const T0 = Date.now() - 1500 * HOUR;
  const customers = [];
  const brief = (c) => ({ id: c.id, merchant_id: c.merchant_id, email: c.email, points_pending: c.points_pending, points_approved: c.points_approved, points_spent: c.points_spent });
  const addCustomer = (k, at) => customers.push({ id: k, merchant_id: `shop-${k}`, email: `buyer${k}@example.com`, phone: null, points_approved: 10 * k, points_pending: 0, points_spent: 0, properties: {}, metadata: {}, rewards_claimed: 0, blocked: false, guest: k % 7 === 0, enrolled: k % 7 !== 0, enrolled_at: iso(T0), referral_id: `r${k}`, referred_by: k === 2 ? { id: 1, merchant_id: 'shop-1' } : null, loyalty_tier_membership: k % 2 ? { started_at: iso(T0), expires_at: null, manual: false, loyalty_tier: { id: 1, name: 'Silver', number: 1, default: true, hidden: false, lower_bound: '0', upper_bound: '500', position: 1 } } : null, insights_segment: k === 3 ? 'Loyal' : null, birthday: null, referral_url: `https://shop.example/r/${k}`, receipt_upload_url: null, loyalty_pass_url: null, loyalty_pass_installed: false, points_expiring_next: null, points_expiry_date: null, linked_merchant_ids: [], created_at: iso(T0), updated_at: iso(at) });
  for (let k = 1; k <= 620; k += 1) addCustomer(k, T0 + k * 2 * HOUR);
  const activities = [1, 2, 3].map((k) => ({ id: k, merchant_id: k === 1 ? 'order-1' : null, value: 50 * k, state: k === 3 ? 'pending' : 'approved', customer: brief(customers[k - 1]), created_at: iso(T0 + k * 100 * HOUR), rule: { id: k === 2 ? null : 4, name: k === 2 ? null : '$purchase', title: k === 2 ? null : 'Make a purchase' } }));
  const transactions = [1, 2].map((k) => ({ id: k, customer: brief(customers[k - 1]), points_approved: 50 * k, points_pending: 0, created_at: iso(T0 + k * 100 * HOUR), resource: 'activity', activity: activities[k - 1] }));
  const page = (rows, q, key, field) => {
    let list = rows;
    const min = q.get(field);
    if (min) {
      if (Number.isNaN(Date.parse(min))) return { status: 400, json: { error: `${field} must be ISO 8601` } };
      const at = field.startsWith('updated') ? 'updated_at' : 'created_at';
      list = rows.filter((r) => r[at] >= new Date(min).toISOString());
    }
    const limit = Math.min(Number(q.get('limit') || 100), 500);
    const start = q.get('cursor') ? Number(q.get('cursor').slice(1)) : 0;
    const end = start + limit;
    return { json: { [key]: list.slice(start, end), cursor: { prev: start ? `c${Math.max(0, start - limit)}` : null, next: end < list.length ? `c${end}` : null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/v2/customers') return page(customers, req.query, 'customers', 'updated_at_min');
    if (req.path === '/v2/activities') return page(activities, req.query, 'activities', 'created_at_min');
    if (req.path === '/v2/transactions') return page(transactions, req.query, 'transactions', 'created_at_min');
    return { status: 404, json: { error: 'Not found' } };
  };
  const advance = () => {
    addCustomer(621, Date.now());
    activities.push({ id: 4, merchant_id: null, value: -100, state: 'approved', customer: brief(customers[620]), created_at: iso(Date.now()), rule: { id: null, name: null, title: null } });
  };
  return { key: KEY, handler, advance };
};

module.exports = { createLoyaltyLionApi, ORIGIN };
