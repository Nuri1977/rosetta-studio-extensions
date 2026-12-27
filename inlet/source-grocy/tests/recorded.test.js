'use strict';
// End to end against recorded Grocy answers (tests/recorded/grocyApi.js,
// sample data written by hand in the shape of Grocy's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// product used up and a shopping item ticked off, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGrocyApi, ORIGIN } = require('./recorded/grocyApi');
const connector = require('../main');

const api = createGrocyApi();
const all = { products: 24, product_groups: 3, locations: 2, quantity_units: 2, stock: 15, stock_log: 40, shopping_list: 6, chores: 1 };

runRecordedApiSuite({
  name: 'Grocy',
  type: 'source-grocy',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, server_url: `${ORIGIN}/api/` },
  badConfig: { api_key: 'wrong', server_url: ORIGIN },
  badMessage: /Grocy refused the API key \(Unauthorized\)/,
  streams: Object.keys(all),
  first: all,
  // Every stream is read whole again.
  second: { ...all, stock_log: 41 },
  after: async ({ n, warehouse }) => {
    const [s] = await warehouse('SELECT amount, product_name FROM raw.stock WHERE product_id = 1');
    assert.deepEqual({ ...s }, { amount: 0, product_name: 'Product 1' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.locations WHERE is_freezer AND active'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.products WHERE NOT active'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.shopping_list WHERE done'), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.stock_log WHERE transaction_type = 'consume'"), 11);
  },
});
