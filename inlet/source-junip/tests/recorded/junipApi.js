'use strict';
// Recorded Junip answers for the tests, written by hand in the shape of
// Junip's API documentation (junip.co/docs/api); NOT captured from a real
// store. Every name in it is made up.
//
// The store key goes in the Junip-Store-Key header. Lists answer
// { <name>: [...], meta: { page: { after, before } } } and page with
// page[size] and page[after]. Errors are { errors: [{ detail }] }; one 429 on
// the way.

const ORIGIN = 'https://api.juniphq.com';
const KEY = 'junip_recorded_key';
const T0 = Date.UTC(2026, 4, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createJunipApi = () => {
  let calls = 0;
  const products = [];
  for (let k = 1; k <= 20; k += 1) products.push({ id: k, remote_id: `gid-${k}`, title: `Candle ${k}`, handle: `candle-${k}`, image_url: null, rating_average: 4.5, rating_count: 6, created_at: iso(T0), updated_at: iso(T0) });
  const review = (k, extra) => ({ id: k, rating: 1 + (k % 5), title: `Lovely ${k}`, body: 'Smells great.', verified_buyer: k % 3 > 0, state: 'approved', up_vote_count: k % 4, down_vote_count: 0, customer: { first_name: 'Mia', last_name: `K${k}` }, photo_urls: [], created_at: iso(T0 + k * H), updated_at: iso(T0 + k * H), ...extra });
  const productReviews = [];
  for (let k = 1; k <= 120; k += 1) productReviews.push(review(k, { product_id: 1 + (k % 20) }));
  const storeReviews = [];
  for (let k = 1; k <= 30; k += 1) storeReviews.push(review(5000 + k));
  const page = (name, rows, q) => {
    const size = Number(q.get('page[size]') || 20);
    const after = q.get('page[after]');
    const from = after ? rows.findIndex((r) => `c${r.id}` === after) + 1 : 0;
    const chunk = rows.slice(from, from + size);
    const more = from + size < rows.length;
    return { json: { [name]: chunk, meta: { page: { after: more ? `c${chunk[chunk.length - 1].id}` : null, before: from ? `c${chunk[0].id}` : null } } } };
  };
  const handler = (req) => {
    if (req.headers['junip-store-key'] !== KEY) return { status: 401, json: { errors: [{ status: '401', detail: 'Invalid store key' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ detail: 'Too many requests' }] } };
    if (req.path === '/v1/products') return page('products', products, req.query);
    if (req.path === '/v1/product_reviews') return page('product_reviews', productReviews, req.query);
    if (req.path === '/v1/store_reviews') return page('store_reviews', storeReviews, req.query);
    return { status: 404, json: { errors: [{ detail: 'Not found' }] } };
  };
  const advance = () => {
    productReviews.push(review(121, { product_id: 3 }));
    productReviews[0].up_vote_count = 12;
  };
  return { key: KEY, handler, advance };
};

module.exports = { createJunipApi, ORIGIN };
