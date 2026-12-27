'use strict';
// End to end against recorded Feefo answers (tests/recorded/feefoApi.js,
// sample data written by hand in the shape of Feefo's API documentation,
// not captured from a real account): check, discover, a first sync of both
// streams into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and an edited review and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFeefoApi, ORIGIN } = require('./recorded/feefoApi');
const connector = require('../main');

const api = createFeefoApi();

runRecordedApiSuite({
  name: 'Feefo',
  type: 'source-feefo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { merchant_identifier: ' ACME-Outdoor ' },
  badConfig: { merchant_identifier: 'nobody' },
  badMessage: /Feefo knows no merchant nobody \(Merchant not found\)/,
  streams: ['service_reviews', 'product_reviews'],
  first: { service_reviews: 198, product_reviews: 229 },
  second: { service_reviews: 198, product_reviews: 231 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('page') === '3' && r.query.get('since_period') === 'all'), 'pages through every review');
    const [s] = await warehouse("SELECT title AS t, rating::INT AS r, customer_display_name AS c FROM raw.service_reviews WHERE id = 's1003'");
    assert.deepEqual({ ...s }, { t: 'Service 3, edited', r: 4, c: 'Customer 3' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.product_reviews WHERE service_review_id IS NULL"), 33);
    assert.equal(await n("SELECT count(*) AS n FROM raw.product_reviews WHERE product_sku = 'TENT-1'"), 77);
  },
});
