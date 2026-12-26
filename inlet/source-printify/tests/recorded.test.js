'use strict';
// End to end against recorded Printify answers (tests/recorded/printifyApi.js,
// sample data written by hand in the shape of Printify's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new product and a second sync. Only shops 1201 and 1202 are picked.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPrintifyApi, ORIGIN } = require('./recorded/printifyApi');
const connector = require('../main');

const api = createPrintifyApi();

runRecordedApiSuite({
  name: 'Printify',
  type: 'source-printify',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.key} `, shop_ids: '1201, 1202' },
  badConfig: { token: 'wrong' },
  badMessage: /Printify refused the personal access token \(Unauthenticated\.\)/,
  streams: ['shops', 'products', 'orders'],
  first: { shops: 2, products: 120, orders: 1 },
  // Every stream is read whole again, with the new product.
  second: { shops: 2, products: 121, orders: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/shops/1201/products.json' && r.query.get('page') === '3'));
    assert.ok(!requests.some((r) => r.path.includes('/1299/')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.products WHERE shop_id = 1201'), 121);
    const [r] = await warehouse("SELECT shop_id, total_price, json_extract_string(address_to, '$.country') AS c, CAST(created_at AS VARCHAR) LIKE '2026-02-01%' AS ok FROM raw.orders");
    assert.deepEqual({ ...r }, { shop_id: 1201n, total_price: 2400n, c: 'US', ok: true });
  },
});
