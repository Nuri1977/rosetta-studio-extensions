'use strict';
// End to end against recorded Maxio Advanced Billing answers
// (tests/recorded/maxioApi.js, sample data written by hand in the shape of
// Maxio's API reference, not captured from a real site): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a new and a changed customer, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMaxioApi, ORIGIN } = require('./recorded/maxioApi');
const connector = require('../main');

const api = createMaxioApi();

runRecordedApiSuite({
  name: 'Maxio Advanced Billing',
  type: 'source-maxio',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { subdomain: ' acme.chargify.com ', region: 'us', api_key: ` ${api.key} ` },
  badConfig: { subdomain: 'acme', api_key: 'wrong' },
  badMessage: /Maxio refused the API key \(HTTP Basic: Access denied\.\)/,
  streams: ['customers', 'subscriptions', 'products', 'invoices', 'events'],
  first: { customers: 450, subscriptions: 1, products: 1, invoices: 1, events: 1 },
  // From the saved time on (the newest record again, inclusive), with the new
  // and the changed customer; products are read whole.
  second: { customers: 3, subscriptions: 1, products: 1, invoices: 1, events: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/customers.json' && r.query.get('page') === '3'));
    assert.ok(requests.some((r) => r.path === '/customers.json' && r.query.get('date_field') === 'updated_at' && r.query.get('start_datetime')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.customers WHERE email = 'renamed@acme.example'"), 1);
    const [s] = await warehouse('SELECT customer_id::INTEGER AS c, product_handle AS h FROM raw.subscriptions');
    assert.deepEqual({ ...s }, { c: 1, h: 'pro-monthly' });
  },
});
