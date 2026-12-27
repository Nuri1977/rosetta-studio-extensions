'use strict';
// End to end against recorded InvenTree answers (tests/recorded/inventreeApi.js,
// sample data written by hand in the shape of InvenTree's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (two pages of parts, with one rate limit
// answer on the way), then a new part and a completed order, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createInventreeApi, ORIGIN } = require('./recorded/inventreeApi');
const connector = require('../main');

const api = createInventreeApi();

runRecordedApiSuite({
  name: 'InvenTree',
  type: 'source-inventree',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'inv-wrong' },
  badMessage: /InvenTree refused the token \(Invalid token\.\)/,
  streams: ['part_categories', 'parts', 'stock_locations', 'stock_items', 'companies', 'purchase_orders', 'sales_orders'],
  first: { part_categories: 2, parts: 102, stock_locations: 1, stock_items: 2, companies: 2, purchase_orders: 1, sales_orders: 1 },
  // Every stream is read whole each time.
  second: { part_categories: 2, parts: 103, stock_locations: 1, stock_items: 2, companies: 2, purchase_orders: 1, sales_orders: 1 },
  after: async ({ warehouse }) => {
    const [p] = await warehouse("SELECT status_text, complete_date::VARCHAR AS done, total_price::DOUBLE AS total FROM raw.purchase_orders WHERE reference = 'PO-0001'");
    assert.deepEqual(p, { status_text: 'Complete', done: '2026-12-26', total: 25 });
    const [s] = await warehouse('SELECT ipn, in_stock::INTEGER AS n FROM raw.parts WHERE pk = 103');
    assert.deepEqual(s, { ipn: 'R-103', n: 10300 });
  },
});
