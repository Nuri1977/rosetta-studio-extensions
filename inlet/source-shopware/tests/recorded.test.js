'use strict';
// End to end against recorded Shopware 6 answers (tests/recorded/shopwareApi.js,
// sample data written by hand in the shape of Shopware's Admin API
// documentation, not captured from a real shop): token, check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a cancelled order and a new one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createShopwareApi, ORIGIN } = require('./recorded/shopwareApi');
const connector = require('../main');

const api = createShopwareApi();

runRecordedApiSuite({
  name: 'Shopware',
  type: 'source-shopware',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { shop_url: `${ORIGIN}/admin`, client_id: ` ${api.id} `, client_secret: ` ${api.secret} ` },
  badConfig: { shop_url: ORIGIN, client_id: api.id, client_secret: 'wrong' },
  badMessage: /The client credentials are invalid/,
  streams: ['products', 'orders', 'customers', 'categories'],
  first: { products: 230, orders: 140, customers: 45, categories: 9 },
  second: { products: 2, orders: 4, customers: 2, categories: 9 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/search/product' && r.body.page === 3), 'pages with page in the search body');
    const [o] = await warehouse("SELECT state, customer_email, amount_total FROM raw.orders WHERE order_number = '10001'");
    assert.deepEqual({ ...o }, { state: 'cancelled', customer_email: 'kunde1@co.example', amount_total: 25 });
    const [p] = await warehouse("SELECT name, stock FROM raw.products WHERE product_number = 'SW10002'");
    assert.deepEqual({ ...p }, { name: 'Mug 2', stock: 2n });
    assert.equal(await n('SELECT count(*) AS n FROM raw.orders'), 141);
    assert.equal(await n("SELECT count(*) AS n FROM raw.categories WHERE name = 'Home'"), 1);
  },
});
