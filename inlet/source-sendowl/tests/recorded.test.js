'use strict';
// End to end against recorded SendOwl answers (tests/recorded/sendowlApi.js,
// sample data written by hand in the shape of SendOwl's API documentation, not
// captured from a real store): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// order and discount, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSendowlApi, ORIGIN } = require('./recorded/sendowlApi');
const connector = require('../main');

const api = createSendowlApi();

runRecordedApiSuite({
  name: 'SendOwl',
  type: 'source-sendowl',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: api.key, api_secret: ` ${api.secret} ` },
  badConfig: { api_key: api.key, api_secret: 'wrong' },
  badMessage: /SendOwl refused the API key or secret \(Invalid credentials\)/,
  streams: ['products', 'packages', 'subscriptions', 'discounts', 'orders'],
  first: { products: 1, packages: 1, subscriptions: 1, discounts: 1, orders: 101 },
  // No changed-since filter, so every stream is read whole again.
  second: { products: 1, packages: 1, subscriptions: 1, discounts: 2, orders: 102 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1_3/orders' && r.query.get('page') === '3'));
    const [o] = await warehouse('SELECT state, gateway, settled_gross, refunded FROM raw.orders WHERE id = 5009');
    assert.deepEqual(o, { state: 'refunded', gateway: 'Stripe', settled_gross: '19.00', refunded: true });
    const [s] = await warehouse('SELECT frequency_interval, recurring_price FROM raw.subscriptions');
    assert.deepEqual(s, { frequency_interval: 'month', recurring_price: '9.00' });
  },
});
