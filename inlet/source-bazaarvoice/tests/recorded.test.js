'use strict';
// End to end against recorded Bazaarvoice answers
// (tests/recorded/bazaarvoiceApi.js, sample data written by hand in the shape
// of the Conversations API documentation, not captured from a real client):
// check (a wrong passkey is an HTTP 200 with HasErrors), discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a changed review and a new answer, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBazaarvoiceApi, ORIGIN } = require('./recorded/bazaarvoiceApi');
const connector = require('../main');
const { bvResults } = require('../hooks');

assert.throws(() => bvResults({ HasErrors: true, Errors: [{ Message: 'Bad filter', Code: 'ERROR_PARAM_INVALID_FILTER_ATTRIBUTE' }] }), /Bazaarvoice answered: Bad filter/);

const api = createBazaarvoiceApi();

runRecordedApiSuite({
  name: 'Bazaarvoice',
  type: 'source-bazaarvoice',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { passkey: ` ${api.key} `, start_date: '2026-01-01' },
  badConfig: { passkey: 'wrong' },
  badMessage: /Bazaarvoice refused the key \(The passkey provided is invalid\)/,
  streams: ['reviews', 'questions', 'answers', 'products'],
  first: { reviews: 230, questions: 40, answers: 60, products: 15 },
  second: { reviews: 2, questions: 1, answers: 2, products: 15 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/data/reviews.json' && r.query.get('Offset') === '200'), 'pages with Offset');
    const [r] = await warehouse("SELECT rating, total_feedback_count AS f, product_id AS p FROM raw.reviews WHERE id = '10005'");
    assert.deepEqual({ ...r }, { rating: 1n, f: 9n, p: 'sku-6' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.answers WHERE is_brand_answer'), 10);
    const [p] = await warehouse("SELECT brand_name AS b, average_rating AS a FROM raw.products WHERE id = 'sku-3'");
    assert.deepEqual({ ...p }, { b: 'Acme', a: 4.2 });
  },
});
