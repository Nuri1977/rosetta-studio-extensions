'use strict';
// Recorded SendOwl API for the tests, written by hand in the shape of
// SendOwl's API documentation (www.sendowl.com/developers/api); NOT captured
// from a real store. Every name and ID in it is made up.
//
// HTTP basic with the API key and secret. Lists page with per_page and page,
// and each record is wrapped in its kind ({ product: {...} }). Errors are
// { error }.

const ORIGIN = 'https://www.sendowl.com';
const KEY = 'so_key_recorded';
const SECRET = 'so_secret_recorded';

const createSendowlApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00Z`;
  const order = (k) => ({ order: { id: 5000 + k, state: k % 9 ? 'complete' : 'refunded', gateway: k % 2 ? 'Stripe' : 'PayPal', buyer_email: `buyer${k}@example.com`, buyer_name: `Buyer ${k}`, buyer_country: 'DE', settled_currency: 'EUR', settled_gross: '19.00', settled_affiliate_fee: '0.00', settled_gateway_fee: '0.85', settled_tax: '3.04', discount_code: k === 3 ? 'WELCOME' : null, for_subscription: false, subscription_id: null, business_name: null, refunded: k % 9 === 0, cart: { cart_items: [{ cart_item: { product_id: 1, quantity: 1 } }] }, created_at: t(1 + (k % 25)), updated_at: t(1 + (k % 25)) } });
  const orders = Array.from({ length: 101 }, (_, k) => order(k + 1));
  const products = [{ product: { id: 1, name: 'E-book', product_type: 'digital', price: '19.00', currency_code: 'EUR', price_is_minimum: false, limit_to_single_qty_in_cart: true, pdf_stamping: true, sales_page_url: 'https://example.com/ebook', instant_buy_url: 'https://transactions.sendowl.com/products/1/buy', add_to_cart_url: 'https://transactions.sendowl.com/products/1/add_to_cart', created_at: t(1), updated_at: t(2) } }];
  const packages = [{ package: { id: 2, name: 'Bundle', price: '29.00', currency_code: 'EUR', price_is_minimum: false, components: { product_ids: [1] }, instant_buy_url: 'https://transactions.sendowl.com/packages/2/buy', created_at: t(3), updated_at: t(3) } }];
  const subscriptions = [{ subscription: { id: 3, name: 'Monthly club', frequency_interval: 'month', frequency_value: 1, recurring_price: '9.00', trial_price: '0.00', trial_frequency: 'week', trial_no_of_occurrences: 1, no_of_occurrences: 0, currency_code: 'EUR', recurring_type: 'standard', instant_buy_url: 'https://transactions.sendowl.com/subscriptions/3/buy', created_at: t(4), updated_at: t(4) } }];
  const discounts = [{ discount: { id: 4, name: 'Welcome', code: 'WELCOME', value: '10', value_type: 'percentage', max_usages: 100, usage_count: 7, single_use: false, expires_at: null, created_at: t(5), updated_at: t(5) } }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${KEY}:${SECRET}`).toString('base64')}`) return { status: 401, json: { error: 'Invalid credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    const list = { '/api/v1/products': products, '/api/v1/packages': packages, '/api/v1/subscriptions': subscriptions, '/api/v1/discounts': discounts, '/api/v1_3/orders': orders }[req.path];
    if (!list) return { status: 404, json: { error: 'Not found' } };
    const size = Number(req.query.get('per_page') || 10); const page = Number(req.query.get('page') || 1);
    return { json: list.slice((page - 1) * size, page * size) };
  };
  const advance = () => { orders.push(order(102)); discounts.push({ discount: { ...discounts[0].discount, id: 6, name: 'Summer', code: 'SUMMER' } }); };
  return { handler, key: KEY, secret: SECRET, advance };
};

module.exports = { createSendowlApi, ORIGIN };
