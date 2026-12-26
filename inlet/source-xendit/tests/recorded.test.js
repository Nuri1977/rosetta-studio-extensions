'use strict';
// End to end against recorded Xendit answers (tests/recorded/xenditApi.js,
// sample data written by hand in the shape of Xendit's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new transaction and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createXenditApi, ORIGIN } = require('./recorded/xenditApi');
const connector = require('../main');

const api = createXenditApi();

runRecordedApiSuite({
  name: 'Xendit',
  type: 'source-xendit',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { secret_key: ' xnd_development_recorded ' },
  badConfig: { secret_key: 'xnd_wrong' },
  badMessage: /Xendit refused the secret key \(API key is not authorized for this API service\)/,
  streams: ['invoices', 'transactions', 'payment_requests', 'refunds', 'payment_methods'],
  first: { invoices: 150, transactions: 120, payment_requests: 5, refunds: 1, payment_methods: 1 },
  // Transactions from an hour before the newest one saved: the two newest and
  // the new one; the rest are read whole again.
  second: { invoices: 150, transactions: 3, payment_requests: 5, refunds: 1, payment_methods: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/invoices' && r.query.get('last_invoice_id') === 'inv99'));
    assert.ok(requests.some((r) => r.path === '/transactions' && r.query.get('after_id') === 'txn_99'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.transactions'), 121);
    const [t] = await warehouse("SELECT cashflow AS c, net_amount::INTEGER AS a, json_extract(fee, '$.xendit_fee')::INTEGER AS f FROM raw.transactions WHERE id = 'txn_10'");
    assert.deepEqual(t, { c: 'MONEY_OUT', a: 145500, f: 4500 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.invoices WHERE paid_at IS NULL'), 38);
  },
});
