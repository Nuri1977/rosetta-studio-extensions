'use strict';
// End to end against recorded Swell answers (tests/recorded/swellApi.js, sample
// data written by hand in the shape of Swell's Backend API documentation, not
// captured from a real store): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// refunded order and a new account, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSwellApi, ORIGIN } = require('./recorded/swellApi');
const connector = require('../main');

const api = createSwellApi();

runRecordedApiSuite({
  name: 'Swell',
  type: 'source-swell',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { store_id: ` ${api.store} `, secret_key: ` ${api.key} ` },
  badConfig: { store_id: api.store, secret_key: 'wrong' },
  badMessage: /Swell refused the store ID or secret key \(Unauthorized\)/,
  streams: ['products', 'categories', 'accounts', 'orders', 'subscriptions', 'payments'],
  first: { products: 3, categories: 1, accounts: 2, orders: 1002, subscriptions: 1, payments: 1 },
  // Only what changed since the saved cursor (the last record again, as the filter is gte).
  second: { products: 1, categories: 1, accounts: 2, orders: 2, subscriptions: 1, payments: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/orders' && r.query.get('page') === '2' && r.query.get('limit') === '1000'));
    assert.ok(requests.some((r) => r.path === '/orders' && r.query.get('where[date_updated][$gte]')));
    const [o] = await warehouse("SELECT canceled, grand_total, items->>'$[0].quantity' AS qty FROM raw.orders WHERE number = '100000'");
    assert.deepEqual(o, { canceled: true, grand_total: 32.5, qty: '1' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.orders WHERE status = 'refunded'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.accounts'), 3);
  },
});
