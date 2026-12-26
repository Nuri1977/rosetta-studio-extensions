'use strict';
// End to end against recorded Snipcart answers (tests/recorded/snipcartApi.js,
// sample data written by hand in the shape of Snipcart's API documentation,
// not captured from a real store): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a shipped and a new order, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSnipcartApi, ORIGIN } = require('./recorded/snipcartApi');
const connector = require('../main');

const api = createSnipcartApi();

runRecordedApiSuite({
  name: 'Snipcart',
  type: 'source-snipcart',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { secret_key: ` ${api.key} ` },
  badConfig: { secret_key: 'wrong' },
  badMessage: /Snipcart refused the secret API key \(Authorization has been denied for this request\.\)/,
  streams: ['orders', 'customers', 'products'],
  first: { orders: 75, customers: 3, products: 2 },
  // No changed-since filter, so every stream is read whole again.
  second: { orders: 76, customers: 3, products: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/orders' && r.query.get('offset') === '50' && r.query.get('limit') === '50'));
    const [o] = await warehouse("SELECT status, final_grand_total AS t, items->>'$[0].name' AS i FROM raw.orders WHERE token = 'tok-1'");
    assert.deepEqual(o, { status: 'Shipped', t: 53, i: 'Mug' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.products WHERE archived'), 1);
    assert.equal(await n('SELECT sum(orders_count) AS n FROM raw.customers'), 6);
  },
});
