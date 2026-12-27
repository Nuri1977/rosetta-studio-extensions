'use strict';
// End to end against recorded Katana answers (tests/recorded/katanaApi.js,
// sample data written by hand in the shape of Katana's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// delivered sales order and a new customer, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKatanaApi, ORIGIN } = require('./recorded/katanaApi');
const connector = require('../main');

const api = createKatanaApi();

runRecordedApiSuite({
  name: 'Katana MRP',
  type: 'source-katana',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Katana refused the API key \(Unauthorized\)/,
  streams: ['products', 'materials', 'variants', 'customers', 'suppliers', 'locations', 'sales_orders', 'manufacturing_orders', 'purchase_orders'],
  first: { products: 2, materials: 1, variants: 560, customers: 1, suppliers: 1, locations: 1, sales_orders: 3, manufacturing_orders: 1, purchase_orders: 1 },
  // Only what changed since the saved cursor (the last record again, as the filter is gte).
  second: { products: 1, materials: 1, variants: 1, customers: 2, suppliers: 1, locations: 1, sales_orders: 2, manufacturing_orders: 1, purchase_orders: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/variants' && r.query.get('page') === '3' && r.query.get('limit') === '250'));
    assert.ok(requests.some((r) => r.path === '/v1/sales_orders' && r.query.get('updated_at_min')));
    const [o] = await warehouse("SELECT status, customer_id::INTEGER AS customer_id, total FROM raw.sales_orders WHERE order_no = 'SO-1'");
    assert.deepEqual(o, { status: 'DELIVERED', customer_id: 1, total: 99.8 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.customers'), 2);
  },
});
