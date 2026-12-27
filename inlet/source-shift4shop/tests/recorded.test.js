'use strict';
// End to end against recorded Shift4Shop answers (tests/recorded/shift4shopApi.js,
// sample data written by hand in the shape of Shift4Shop's API documentation,
// not captured from a real store): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited order and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createShift4ShopApi, ORIGIN } = require('./recorded/shift4shopApi');
const connector = require('../main');

const api = createShift4ShopApi();

runRecordedApiSuite({
  name: 'Shift4Shop',
  type: 'source-shift4shop',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { store_url: ` ${api.store}/ `, private_key: ` ${api.key} `, token: api.token },
  badConfig: { store_url: api.store, private_key: api.key, token: 'wrong' },
  badMessage: /Shift4Shop refused the key or token for mystore\.3dcartstores\.com \(unauthorized\)/,
  streams: ['orders', 'products', 'customers', 'categories', 'order_statuses'],
  first: { orders: 450, products: 60, customers: 90, categories: 3, order_statuses: 3 },
  second: { orders: 451, products: 60, customers: 90, categories: 3, order_statuses: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/3dCartWebAPI/v2/Orders' && r.query.get('offset') === '400' && r.query.get('limit') === '200'), 'pages with limit and offset');
    const [o] = await warehouse("SELECT order_status_id::INT AS s, order_amount AS a, json_extract_string(order_items, '$[0].ItemID') AS i FROM raw.orders WHERE order_id = 10009");
    assert.deepEqual({ ...o }, { s: 5, a: 29, i: 'SKU1' });
    const [p] = await warehouse('SELECT sku AS s, price AS p, hide AS h FROM raw.products WHERE catalog_id = 559');
    assert.deepEqual({ ...p }, { s: 'SKU59', p: 79, h: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.customers WHERE company <> ''"), 30);
    assert.equal(await n('SELECT count(*) AS n FROM raw.categories WHERE parent_id = 1'), 1);
  },
});
