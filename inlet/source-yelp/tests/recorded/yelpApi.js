'use strict';
// Recorded Yelp Places API (Yelp Fusion) for the tests, written by hand in the
// shape of its documentation (docs.developer.yelp.com); NOT captured from the
// real API. Every value in it is made up.
//
// The key goes in "Authorization: Bearer <key>" on api.yelp.com/v3.
// /businesses/search takes location, term, categories, locale, sort_by, limit
// (at most 50) and offset (limit + offset at most 240) and answers
// { businesses, total, region }; /businesses/{id}/reviews answers { reviews,
// total, possible_languages }; /categories answers { categories }. Errors
// answer { error: { code, description } }: 401 TOKEN_INVALID for a bad key,
// 429 TOO_MANY_REQUESTS_PER_SECOND.

const ORIGIN = 'https://api.yelp.com';
const KEY = 'yelpKey0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJ';

const createYelpApi = () => {
  let calls = 0;
  const shops = [
    { id: 'b1', name: 'Made-up Coffee', categories: [{ alias: 'coffee', title: 'Coffee & Tea' }], rating: 4.5 },
    { id: 'b2', name: 'Made-up Roasters', categories: [{ alias: 'coffee', title: 'Coffee & Tea' }, { alias: 'bakeries', title: 'Bakeries' }], rating: 4 },
  ];
  const biz = (b, k) => ({ ...b, alias: b.name.toLowerCase().replace(/ /g, '-'), image_url: `https://s3-media1.fl.yelpcdn.com/bphoto/${b.id}/o.jpg`, is_closed: false, url: `https://www.yelp.com/biz/${b.id}`, review_count: 100 + k, coordinates: { latitude: 37.78 + k / 100, longitude: -122.41 }, transactions: ['pickup'], price: k ? '$$' : undefined, location: { address1: `${k + 1} Made-up St`, address2: '', city: 'San Francisco', zip_code: '94103', country: 'US', state: 'CA', display_address: [] }, phone: '+14150000000', display_phone: '(415) 000-0000', distance: 250.5 + k });
  const handler = (req) => {
    const q = req.query;
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: { code: 'TOKEN_INVALID', description: 'Invalid access token or authorization header.' } } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: { code: 'TOO_MANY_REQUESTS_PER_SECOND', description: 'You have exceeded the queries-per-second limit for this endpoint. Try reducing the rate at which you make queries.' } } };
    if (req.path === '/v3/businesses/search') {
      const limit = Number(q.get('limit')); const offset = Number(q.get('offset') || 0);
      if (!q.get('location')) return { status: 400, json: { error: { code: 'VALIDATION_ERROR', description: 'Please specify a location or a latitude and longitude' } } };
      if (limit > 50 || limit + offset > 240) return { status: 400, json: { error: { code: 'VALIDATION_ERROR', description: 'Too many results requested, limit+offset must be <= 240.' } } };
      const rows = shops.filter((s) => !q.get('categories') || s.categories.some((c) => c.alias === q.get('categories'))).map(biz);
      return { json: { businesses: rows.slice(offset, offset + limit), total: rows.length, region: { center: { longitude: -122.41, latitude: 37.78 } } } };
    }
    const m = req.path.match(/^\/v3\/businesses\/(\w+)\/reviews$/);
    if (m) {
      if (q.get('sort_by') !== 'newest') return { status: 400, json: { error: { code: 'VALIDATION_ERROR', description: 'bad sort_by' } } };
      return { json: { reviews: [{ id: `r-${m[1]}-1`, url: `https://www.yelp.com/biz/${m[1]}?hrid=1`, text: 'Made-up excerpt...', rating: 5, time_created: '2026-12-01 10:15:00', user: { id: 'u1', profile_url: 'https://www.yelp.com/user_details?userid=u1', image_url: null, name: 'Jane D.' } }], total: 1, possible_languages: ['en'] } };
    }
    if (req.path === '/v3/categories') return { json: { categories: [{ alias: 'coffee', title: 'Coffee & Tea', parent_aliases: ['food'], country_whitelist: [], country_blacklist: [] }, { alias: 'food', title: 'Food', parent_aliases: [], country_whitelist: [], country_blacklist: [] }] } };
    return { status: 404, json: { error: { code: 'NOT_FOUND', description: 'Resource could not be found.' } } };
  };
  return { handler, advance: () => { shops.push({ id: 'b3', name: 'Made-up Espresso', categories: [{ alias: 'coffee', title: 'Coffee & Tea' }], rating: 3.5 }); } };
};

module.exports = { createYelpApi, ORIGIN, KEY };
