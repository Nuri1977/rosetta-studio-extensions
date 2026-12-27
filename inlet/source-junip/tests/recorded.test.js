'use strict';
// End to end against recorded Junip answers (tests/recorded/junipApi.js,
// sample data written by hand in the shape of Junip's API documentation, not
// captured from a real store): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// review and new votes, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJunipApi, ORIGIN } = require('./recorded/junipApi');
const connector = require('../main');

const api = createJunipApi();

runRecordedApiSuite({
  name: 'Junip',
  type: 'source-junip',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { store_key: ` ${api.key} ` },
  badConfig: { store_key: 'wrong' },
  badMessage: /Junip refused the store key \(Invalid store key\)/,
  streams: ['products', 'product_reviews', 'store_reviews'],
  first: { products: 20, product_reviews: 120, store_reviews: 30 },
  second: { products: 20, product_reviews: 121, store_reviews: 30 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/product_reviews' && r.query.get('page[after]') === 'c100'), 'pages with page[after]');
    const [r] = await warehouse('SELECT up_vote_count AS u, product_id AS p, customer_last_name AS c FROM raw.product_reviews WHERE id = 1');
    assert.deepEqual({ ...r }, { u: 12n, p: 2n, c: 'K1' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.store_reviews WHERE verified_buyer'), 20);
  },
});
