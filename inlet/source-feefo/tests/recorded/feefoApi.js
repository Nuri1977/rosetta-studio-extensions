'use strict';
// Recorded Feefo Reviews API for the tests, written by hand in the shape of
// Feefo's API documentation (help.feefo.com, Reviews API); NOT captured from
// a real account. Every name in it is made up.
//
// /api/20/reviews/all takes merchant_identifier, page and page_size (at most
// 100) and answers { summary: { meta: { count, pages, page_size,
// current_page } }, reviews }. A review has a service part (the merchant
// review), a products list (product reviews), or both. Public fields need no
// sign-in.

const ORIGIN = 'https://api.feefo.com';
const MERCHANT = 'acme-outdoor';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createFeefoApi = () => {
  let calls = 0;
  const reviews = [];
  const add = (k) => reviews.push({
    merchant: { identifier: MERCHANT }, url: `https://www.feefo.com/reviews/${MERCHANT}/${k}`, last_updated_date: iso(T0 + k * 3600000), products_purchased: [`Tent ${k % 4}`],
    customer: { display_name: `Customer ${k}`, display_location: k % 2 ? 'Leeds' : 'Bath' },
    service: k % 7 === 6 ? undefined : { id: `s${1000 + k}`, title: `Service ${k}`, review: `Good service ${k}`, created_at: iso(T0 + k * 3000000), helpful_votes: k % 3, rating: { min: 1, max: 5, rating: 1 + (k % 5) }, thread: [] },
    products: Array.from({ length: k % 3 }, (_, j) => ({ id: `p${k}-${j}`, review: `Product ${k}-${j}`, created_at: iso(T0 + k * 3000000), helpful_votes: 0, rating: { min: 1, max: 5, rating: 5 - j }, attributes: [{ name: 'Quality', min: 1, max: 5, rating: 4 }], product: { title: `Tent ${j}`, sku: `TENT-${j}`, parent_sku: 'TENT' } })),
  });
  for (let k = 0; k < 230; k += 1) add(k);
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: ['Too many requests'] } };
    if (req.path !== '/api/20/reviews/all') return { status: 404, json: { errors: ['Not found'] } };
    if (req.query.get('merchant_identifier') !== MERCHANT) return { status: 404, json: { errors: ['Merchant not found'] } };
    const size = Math.min(Number(req.query.get('page_size') || 20), 100);
    const page = Number(req.query.get('page') || 1);
    const sorted = [...reviews].sort((a, b) => b.last_updated_date.localeCompare(a.last_updated_date));
    return { json: { summary: { meta: { count: sorted.length, pages: Math.ceil(sorted.length / size), page_size: size, current_page: page } }, reviews: sorted.slice((page - 1) * size, page * size) } };
  };
  return { merchant: MERCHANT, handler, advance: () => { add(230); reviews[3].service.title = 'Service 3, edited'; reviews[3].last_updated_date = iso(T0 + 999 * 3600000); } };
};

module.exports = { createFeefoApi, ORIGIN };
