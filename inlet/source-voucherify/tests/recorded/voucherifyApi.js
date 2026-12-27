'use strict';
// Recorded Voucherify API for the tests, written by hand in the shape of
// Voucherify's API documentation (docs.voucherify.io/reference); NOT captured
// from a real project. Every name, code and address in it is made up.
//
// X-App-Id and X-App-Token headers. Lists are { object: 'list', data_ref,
// <data_ref>: [...], total } and take limit (100 at most) and page;
// redemptions also take created_at[after]. Errors are { code, message, details }.

const ORIGIN = 'https://us1.api.voucherify.io';
const ID = '00000000-app-id';
const TOKEN = 'example-secret-key';
const HOUR = 3600 * 1000;

const createVoucherifyApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const t = (k) => ({ created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + (k + 1) * HOUR) });
  const data = {
    campaigns: [{ id: 'camp_1', name: 'Winter sale', campaign_type: 'DISCOUNT_COUPONS', type: 'AUTO_UPDATE', category: null, description: '', active: true, auto_join: false, join_once: false, vouchers_count: 250, metadata: {}, voucher: { type: 'DISCOUNT_VOUCHER', discount: { type: 'PERCENT', percent_off: 10 } }, start_date: iso(T0), expiration_date: null, ...t(0) }],
    vouchers: Array.from({ length: 250 }, (_, k) => ({ id: `v_${k}`, code: `WINTER-${k}`, campaign: 'Winter sale', campaign_id: 'camp_1', category: null, type: 'DISCOUNT_VOUCHER', active: true, is_referral_code: false, holder_id: null, redemption: { quantity: 1, redeemed_quantity: k % 7 ? 0 : 1, object: 'list' }, publish: { count: 1 }, discount: { type: 'PERCENT', percent_off: 10 }, gift: null, loyalty_card: null, metadata: {}, start_date: null, expiration_date: null, ...t(k) })),
    customers: [1, 2].map((k) => ({ id: `cust_${k}`, source_id: `shop-${k}`, name: `Customer ${k}`, email: `c${k}@example.com`, phone: null, description: null, address: { city: 'Warsaw', country: 'PL' }, summary: { redemptions: { total_redeemed: 1 }, orders: { total_amount: 5000 } }, loyalty: {}, metadata: {}, ...t(k) })),
    redemptions: Array.from({ length: 36 }, (_, k) => ({ id: `r_${k}`, object: 'redemption', date: iso(T0 + k * 7 * HOUR), customer_id: 'cust_1', tracking_id: 'track_1', result: k === 5 ? 'FAILURE' : 'SUCCESS', status: k === 5 ? 'FAILED' : 'SUCCEEDED', failure_code: k === 5 ? 'voucher_expired' : null, amount: 500, voucher: { id: `v_${k * 7}`, code: `WINTER-${k * 7}` }, order: { id: `ord_${k}`, amount: 5000 }, channel: { channel_id: 'user_1', channel_type: 'API' }, promotion_tier: null, metadata: {} })),
    orders: [1].map((k) => ({ id: `ord_${k}`, source_id: 'shop-order-1', status: 'PAID', customer_id: 'cust_1', amount: 5000, discount_amount: 500, total_amount: 4500, items: [{ product_id: 'prod_1', quantity: 1, amount: 5000 }], metadata: {}, ...t(k) })),
    products: [{ id: 'prod_1', source_id: 'sku-1', name: 'Scarf', price: 5000, attributes: ['color'], metadata: {}, ...t(0) }],
  };
  const handler = (req) => {
    if (req.headers['x-app-id'] !== ID || req.headers['x-app-token'] !== TOKEN) return { status: 401, json: { code: 401, key: 'unauthorized', message: 'Unauthorized', details: 'Wrong application keys' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 429, message: 'Too many requests' } };
    const name = req.path.replace(/^\/v1\//, '');
    if (!data[name]) return { status: 404, json: { code: 404, message: 'Resource not found' } };
    let all = data[name];
    const after = req.query.get('created_at[after]');
    if (name === 'redemptions' && after) all = all.filter((r) => r.date > after);
    const limit = Math.min(Number(req.query.get('limit') || 10), 100);
    const page = Number(req.query.get('page') || 1);
    return { json: { object: 'list', data_ref: name, [name]: all.slice((page - 1) * limit, page * limit), total: all.length } };
  };
  const advance = () => {
    data.vouchers[3] = { ...data.vouchers[3], active: false };
    data.redemptions.push({ ...data.redemptions[0], id: 'r_new', date: iso(Date.now()) });
  };
  return { handler, id: ID, token: TOKEN, advance };
};

module.exports = { createVoucherifyApi, ORIGIN };
