'use strict';
// End to end against recorded Jumpseller answers (tests/recorded/jumpsellerApi.js,
// sample data written by hand in the shape of Jumpseller's API documentation,
// not captured from a real store): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new order, a shipped order and a sold out product, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJumpsellerApi, ORIGIN } = require('./recorded/jumpsellerApi');
const connector = require('../main');

const api = createJumpsellerApi();

runRecordedApiSuite({
  name: 'Jumpseller',
  type: 'source-jumpseller',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { login: ` ${api.login} `, auth_token: ` ${api.key} ` },
  badConfig: { login: api.login, auth_token: 'wrong' },
  badMessage: /Jumpseller refused the login and token \(Unauthorized: login or authtoken not valid\)/,
  streams: ['products', 'orders', 'customers', 'categories'],
  first: { products: 130, orders: 210, customers: 40, categories: 8 },
  second: { products: 130, orders: 211, customers: 40, categories: 8 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/orders.json' && r.query.get('page') === '3' && r.query.get('limit') === '100'), 'pages with page and limit');
    const [o] = await warehouse('SELECT status, total, customer_id FROM raw.orders WHERE id = 9001');
    assert.deepEqual({ ...o }, { status: 'Shipped', total: 12990, customer_id: 302n });
    const [p] = await warehouse('SELECT stock, sku FROM raw.products WHERE id = 1');
    assert.deepEqual({ ...p }, { stock: 0n, sku: 'POL-1' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.orders'), 211);
  },
});
