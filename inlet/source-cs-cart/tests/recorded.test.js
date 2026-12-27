'use strict';
// End to end against recorded CS-Cart answers (tests/recorded/csCartApi.js,
// sample data written by hand in the shape of CS-Cart's REST API
// documentation, not captured from a real store): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new order and a sold out product, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCsCartApi, ORIGIN } = require('./recorded/csCartApi');
const connector = require('../main');

const api = createCsCartApi();

runRecordedApiSuite({
  name: 'CS-Cart',
  type: 'source-cs-cart',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { store_url: `${ORIGIN}/api/`, email: ` ${api.email} `, api_key: ` ${api.key} ` },
  badConfig: { store_url: ORIGIN, email: api.email, api_key: 'wrong' },
  badMessage: /CS-Cart \(shop\.example\.com\) refused the email and API key \(Unauthorized\)/,
  streams: ['products', 'orders', 'users', 'categories'],
  first: { products: 240, orders: 150, users: 30, categories: 11 },
  second: { products: 240, orders: 151, users: 30, categories: 11 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/2.0/products' && r.query.get('page') === '3'), 'pages with page');
    const [p] = await warehouse("SELECT amount, price, strftime(created_at AT TIME ZONE 'UTC', '%Y-%m-%d') AS d FROM raw.products WHERE product_id = 1");
    assert.deepEqual({ ...p }, { amount: 0n, price: 25, d: '2025-12-31' });
    const [o] = await warehouse('SELECT status, total, user_id FROM raw.orders WHERE order_id = 701');
    assert.deepEqual({ ...o }, { status: 'C', total: 55, user_id: 2n });
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE last_login_at IS NULL'), 10);
  },
});
