'use strict';
// End to end against recorded SHOPLINE answers (tests/recorded/shoplineApi.js,
// sample data written by hand in the shape of SHOPLINE's REST Admin API
// documentation, not captured from a real store): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a refunded order and a new customer, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createShoplineApi, ORIGIN } = require('./recorded/shoplineApi');
const connector = require('../main');

const api = createShoplineApi();

runRecordedApiSuite({
  name: 'SHOPLINE',
  type: 'source-shopline',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { handle: ' Acme.myshopline.com ', access_token: ` ${api.key} ` },
  badConfig: { handle: 'acme', access_token: 'wrong' },
  badMessage: /SHOPLINE refused the access token for acme \(\[API\] Invalid API key/,
  streams: ['orders', 'customers', 'products'],
  first: { orders: 230, customers: 50, products: 30 },
  second: { orders: 3, customers: 3, products: 30 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/orders.json') && r.query.get('page_info')), 'follows page_info links');
    const [o] = await warehouse("SELECT financial_status, current_total_price, customer_id FROM raw.orders WHERE id = '21001'");
    assert.deepEqual({ ...o }, { financial_status: 'refunded', current_total_price: 49.9, customer_id: '42002' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.orders WHERE fulfillment_status IS NULL"), 76);
    assert.equal(await n('SELECT count(*) AS n FROM raw.customers'), 51);
    assert.equal(await n("SELECT count(*) AS n FROM raw.products WHERE status = 'archived'"), 3);
  },
});
