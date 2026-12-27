'use strict';
// End to end against recorded inFlow Inventory answers
// (tests/recorded/inflowApi.js, sample data written by hand in the shape of
// inFlow's API documentation, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new and a renamed product and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createInflowApi, ORIGIN } = require('./recorded/inflowApi');
const connector = require('../main');

const api = createInflowApi();

runRecordedApiSuite({
  name: 'inFlow Inventory',
  type: 'source-inflow-inventory',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { company_id: ` ${api.company.toUpperCase()} `, api_key: ` ${api.key} ` },
  badConfig: { company_id: api.company, api_key: 'wrong' },
  badMessage: /inFlow refused the API key for company 9b2f5c1e-0000-4000-8000-00000000c0de \(Invalid API key\)/,
  streams: ['products', 'customers', 'vendors', 'locations', 'sales_orders', 'purchase_orders'],
  first: { products: 230, customers: 105, vendors: 1, locations: 2, sales_orders: 40, purchase_orders: 6 },
  second: { products: 231, customers: 105, vendors: 1, locations: 2, sales_orders: 40, purchase_orders: 6 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/products') && r.query.get('after') === 'a0000000-0000-4000-8000-000000000199'), 'pages after the last product id');
    const [p] = await warehouse("SELECT name AS n, sku AS s, item_type AS t FROM raw.products WHERE product_id = 'a0000000-0000-4000-8000-000000000008'");
    assert.deepEqual({ ...p }, { n: 'Widget 8, renamed', s: 'W-8', t: 'StockedProduct' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.products WHERE NOT is_active'), 14);
    assert.equal(await n("SELECT count(*) AS n FROM raw.sales_orders WHERE payment_status = 'Owing'"), 14);
  },
});
