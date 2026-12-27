'use strict';
// End to end against recorded Veeqo answers (tests/recorded/veeqoApi.js,
// sample data written by hand in the shape of Veeqo's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// shipped and a new order, and a second sync that asks only for changes.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createVeeqoApi, ORIGIN } = require('./recorded/veeqoApi');
const connector = require('../main');

const api = createVeeqoApi();

runRecordedApiSuite({
  name: 'Veeqo',
  type: 'source-veeqo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Veeqo refused the API key \(Unauthorised\)/,
  streams: ['orders', 'products', 'customers', 'warehouses', 'channels', 'suppliers'],
  first: { orders: 140, products: 1, customers: 3, warehouses: 1, channels: 2, suppliers: 1 },
  // Orders and products: only what changed since the saved cursor (the last
  // order again, as the filter includes it); the rest whole again.
  second: { orders: 3, products: 1, customers: 3, warehouses: 1, channels: 2, suppliers: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/orders' && r.query.get('page') === '2' && r.query.get('page_size') === '100'));
    assert.ok(requests.some((r) => r.path === '/orders' && r.query.get('updated_at_min') > '2001'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.orders'), 141);
    const [o] = await warehouse("SELECT status, channel_name AS c, line_items->>'$[0].sellable.sku_code' AS s FROM raw.orders WHERE id = 1");
    assert.deepEqual(o, { status: 'shipped', c: 'Web shop', s: 'MUG-1' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.orders WHERE status = 'shipped'"), 24);
  },
});
