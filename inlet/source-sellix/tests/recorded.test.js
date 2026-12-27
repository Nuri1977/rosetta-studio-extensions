'use strict';
// End to end against recorded Sellix answers (tests/recorded/sellixApi.js,
// sample data written by hand in the shape of Sellix's API documentation, not
// captured from a real store): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// order, a refund and a used coupon, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSellixApi, ORIGIN } = require('./recorded/sellixApi');
const connector = require('../main');

const api = createSellixApi();

runRecordedApiSuite({
  name: 'Sellix',
  type: 'source-sellix',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, merchant: ' ana-ebooks ' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Sellix refused the API key \(Unauthorized\)/,
  streams: ['orders', 'products', 'customers', 'coupons'],
  first: { orders: 260, products: 20, customers: 50, coupons: 4 },
  second: { orders: 261, products: 20, customers: 50, coupons: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/orders' && r.query.get('page') === '3' && r.query.get('limit') === '100'), 'pages with page and limit');
    assert.ok(requests.filter((r) => r.path === '/v1/orders').every((r) => r.headers['x-sellix-merchant'] === 'ana-ebooks'), 'sends the store name');
    const [o] = await warehouse('SELECT status, total, customer_id FROM raw.orders WHERE uniqid = \'ord-1\'');
    assert.deepEqual({ ...o }, { status: 'REFUNDED', total: 9.99, customer_id: 'cst-2' });
    assert.equal(await n('SELECT used AS n FROM raw.coupons WHERE code = \'SAVE1\''), 50);
    assert.equal(await n('SELECT count(*) AS n FROM raw.products WHERE unlisted = false'), 20);
  },
});
