'use strict';
// End to end against recorded Tiendanube answers (tests/recorded/tiendanubeApi.js,
// sample data written by hand in the shape of Tiendanube's API documentation,
// not captured from a real store): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a changed product and a new order, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTiendanubeApi, ORIGIN } = require('./recorded/tiendanubeApi');
const connector = require('../main');

const api = createTiendanubeApi();

runRecordedApiSuite({
  name: 'Tiendanube',
  type: 'source-tiendanube',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { store_id: ` ${api.store} `, access_token: ` ${api.key} ` },
  badConfig: { store_id: api.store, access_token: 'wrong' },
  badMessage: /Tiendanube refused the access token \(Invalid access token\)/,
  streams: ['products', 'orders', 'customers', 'categories', 'coupons'],
  first: { products: 250, orders: 230, customers: 60, categories: 12, coupons: 5 },
  second: { products: 2, orders: 3, customers: 1, categories: 12, coupons: 5 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/123456/products' && r.query.get('page') === '2'), 'follows the Link header');
    const [p] = await warehouse("SELECT published, name->>'es' AS name, updated_at FROM raw.products WHERE id = 5");
    assert.equal(p.published, false);
    assert.equal(p.name, 'Producto 5');
    const [o] = await warehouse('SELECT total, customer_id, created_at FROM raw.orders WHERE id = 5001');
    assert.deepEqual({ total: o.total, customer_id: o.customer_id }, { total: 110, customer_id: 72n });
    assert.equal(await n('SELECT count(*) AS n FROM raw.orders'), 231);
  },
});
