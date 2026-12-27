'use strict';
// End to end against recorded Fourthwall answers (tests/recorded/fourthwallApi.js,
// sample data written by hand in the shape of Fourthwall's API documentation,
// not captured from a real shop): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and a cancelled order and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFourthwallApi, ORIGIN } = require('./recorded/fourthwallApi');
const connector = require('../main');

const api = createFourthwallApi();

runRecordedApiSuite({
  name: 'Fourthwall',
  type: 'source-fourthwall',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { username: ` ${api.user} `, password: api.pass },
  badConfig: { username: api.user, password: 'wrong' },
  badMessage: /Fourthwall refused the API user api-user-recorded \(Bad credentials\)/,
  streams: ['orders', 'products', 'product_variants'],
  first: { orders: 215, products: 4, product_variants: 12 },
  second: { orders: 2, products: 4, product_variants: 12 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/open-api/v1.0/order' && r.query.get('page') === '2'), 'pages through the orders from page 0');
    assert.ok(requests.some((r) => r.query.get('updatedAt[gt]') === '2026-01-09T22:00:00.000Z'), 'the second sync reads after the saved cursor');
    const [o] = await warehouse("SELECT status AS s, total::DOUBLE AS t, friendly_id AS f FROM raw.orders WHERE id = 'ord_4'");
    assert.deepEqual({ ...o }, { s: 'CANCELLED', t: 31, f: 'FW1004' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.orders'), 216);
    assert.equal(await n("SELECT count(*) AS n FROM raw.product_variants WHERE stock_type = 'LIMITED' AND in_stock = 0"), 3);
  },
});
