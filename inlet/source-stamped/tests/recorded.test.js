'use strict';
// End to end against recorded Stamped answers (tests/recorded/stampedApi.js,
// sample data written by hand in the shape of Stamped's API documentation,
// not captured from a real account): check, discover, a first sync of both
// streams into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and a replied review and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStampedApi, ORIGIN } = require('./recorded/stampedApi');
const connector = require('../main');

const api = createStampedApi();

runRecordedApiSuite({
  name: 'Stamped',
  type: 'source-stamped',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { store_hash: ` ${api.store} `, public_key: api.pub, private_key: ` ${api.priv} ` },
  badConfig: { store_hash: api.store, public_key: api.pub, private_key: 'wrong' },
  badMessage: /Stamped refused the API keys for store 81234 \(Invalid API key\)/,
  streams: ['reviews', 'questions'],
  first: { reviews: 215, questions: 12 },
  second: { reviews: 216, questions: 12 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/reviews') && r.query.get('page') === '3'), 'pages through the reviews');
    const [r] = await warehouse('SELECT reply AS r, rating::INT AS s, product_sku AS p FROM raw.reviews WHERE id = 70004');
    assert.deepEqual({ ...r }, { r: 'We are sorry to hear that', s: 5, p: 'MUG-4' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.reviews WHERE review_state = 0'), 24);
    assert.equal(await n('SELECT count(*) AS n FROM raw.questions WHERE reply IS NOT NULL'), 6);
  },
});
