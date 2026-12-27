'use strict';
// Recorded Fourthwall Open API for the tests, written by hand in the shape of
// Fourthwall's API documentation (docs.fourthwall.com); NOT captured from a
// real shop. Every name in it is made up.
//
// Basic sign-in with an Open API user. /open-api/v1.0/order and /products
// take page (from 0) and size (at most 100) and answer { results, total,
// page, size, totalPages }; /order also takes updatedAt[gt]. Money is
// { value, currency }.

const ORIGIN = 'https://api.fourthwall.com';
const USER = 'api-user-recorded';
const PASS = 'api-pass-recorded';
const AUTH = `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`;
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const usd = (value) => ({ value, currency: 'USD' });

const createFourthwallApi = () => {
  let calls = 0;
  const orders = [];
  const add = (k) => orders.push({ id: `ord_${k}`, friendlyId: `FW${1000 + k}`, shopId: 'sh_1', checkoutId: `ch_${k}`, promotionId: k % 10 ? null : 'pr_1', status: k % 6 ? 'DELIVERED' : 'CONFIRMED', email: `fan${k}@example.com`, emailMarketingOptIn: k % 2 === 0, username: `fan${k}`, message: null, amounts: { subtotal: usd(20 + k), shipping: usd(5), tax: usd(2), donation: usd(k % 7 ? 0 : 3), discount: usd(k % 10 ? 0 : 4), total: usd(27 + k + (k % 7 ? 0 : 3) - (k % 10 ? 0 : 4)), giftCards: [] }, billing: { address: { country: 'US' } }, shipping: { address: { name: `Fan ${k}`, country: 'US' } }, offers: [{ id: 'of_1', name: 'Hoodie' }], source: { type: 'ORDER' }, metadata: null, createdAt: iso(T0 + k * 3600000), updatedAt: iso(T0 + k * 3600000) });
  for (let k = 0; k < 215; k += 1) add(k);
  const products = Array.from({ length: 4 }, (_, k) => ({ id: `of_${k}`, name: `Item ${k}`, slug: `item-${k}`, description: '', type: 'STANDARD', state: k === 3 ? 'SOLD_OUT' : 'AVAILABLE', access: 'PUBLIC', images: [], createdAt: iso(T0), updatedAt: iso(T0), variants: ['S', 'M', 'L'].map((size) => ({ id: `va_${k}_${size}`, name: `Item ${k} ${size}`, sku: `IT${k}-${size}`, unitPrice: usd(30 + k), compareAtPrice: null, unitCost: usd(12), attributes: { size: { name: size } }, stock: k === 3 ? { type: 'LIMITED', inStock: 0 } : { type: 'UNLIMITED' } })) }));
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { message: 'Bad credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    let all;
    if (req.path === '/open-api/v1.0/products') all = products;
    else if (req.path === '/open-api/v1.0/order') { const gt = req.query.get('updatedAt[gt]'); all = orders.filter((o) => !gt || o.updatedAt > gt).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)); }
    else return { status: 404, json: { message: 'Not found' } };
    const size = Math.min(Number(req.query.get('size') || 20), 100);
    const page = Number(req.query.get('page') || 0);
    return { json: { results: all.slice(page * size, (page + 1) * size), total: all.length, page, size, totalPages: Math.max(1, Math.ceil(all.length / size)) } };
  };
  return { user: USER, pass: PASS, handler, advance: () => { add(215); orders[4].status = 'CANCELLED'; orders[4].updatedAt = iso(T0 + 400 * 3600000); } };
};

module.exports = { createFourthwallApi, ORIGIN };
