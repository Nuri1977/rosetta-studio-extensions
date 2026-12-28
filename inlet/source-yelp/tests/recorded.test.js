'use strict';
// End to end against recorded Yelp answers (tests/recorded/yelpApi.js, sample
// data written by hand in the shape of the Yelp Places API documentation, not
// captured from the real API): check, discover, a first sync of every stream
// into a DuckDB warehouse (reviews per business, with one rate limit answer on
// the way), then a new business and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createYelpApi, ORIGIN, KEY } = require('./recorded/yelpApi');
const connector = require('../main');

const api = createYelpApi();

runRecordedApiSuite({
  name: 'Yelp',
  type: 'source-yelp',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, location: 'San Francisco, CA', term: 'coffee', categories: 'coffee' },
  badConfig: { api_key: 'wrong', location: 'San Francisco, CA' },
  badMessage: /Yelp refused the API key/,
  streams: ['businesses', 'reviews', 'categories'],
  first: { businesses: 2, reviews: 2, categories: 2 },
  second: { businesses: 3, reviews: 3, categories: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/v3/businesses/search').every((r) => Number(r.query.get('limit')) + Number(r.query.get('offset') || 0) <= 240), 'stays within limit + offset of 240');
    const [b] = await warehouse("SELECT city, price, latitude, categories FROM raw.businesses WHERE id = 'b2'");
    assert.deepEqual({ ...b, categories: JSON.parse(b.categories) }, { city: 'San Francisco', price: '$$', latitude: 37.79, categories: ['coffee', 'bakeries'] });
    const [r] = await warehouse("SELECT business_id, rating, user_name FROM raw.reviews WHERE id = 'r-b1-1'");
    assert.deepEqual({ ...r }, { business_id: 'b1', rating: 5n, user_name: 'Jane D.' });
  },
});
