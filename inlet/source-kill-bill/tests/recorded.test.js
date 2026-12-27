'use strict';
// End to end against recorded Kill Bill answers (tests/recorded/killBillApi.js,
// sample data written by hand in the shape of Kill Bill's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a
// retried payment, a cancelled subscription and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKillBillApi, ORIGIN } = require('./recorded/killBillApi');
const connector = require('../main');

const api = createKillBillApi();

runRecordedApiSuite({
  name: 'Kill Bill',
  type: 'source-kill-bill',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/1.0/kb/`, username: ` ${api.user} `, password: api.password, api_key: api.apiKey, api_secret: api.apiSecret },
  badConfig: { url: ORIGIN, username: api.user, password: api.password, api_key: api.apiKey, api_secret: 'wrong' },
  badMessage: /Kill Bill refused the username, password or tenant key/,
  streams: ['accounts', 'bundles', 'subscriptions', 'invoices', 'payments', 'payment_transactions', 'payment_methods'],
  first: { accounts: 2, bundles: 2, subscriptions: 2, invoices: 2, payments: 2, payment_transactions: 2, payment_methods: 2 },
  // Every stream is read whole each time.
  second: { accounts: 2, bundles: 2, subscriptions: 2, invoices: 2, payments: 2, payment_transactions: 3, payment_methods: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT t.status FROM raw.payment_transactions t JOIN raw.payments p ON p.payment_id = t.payment_id WHERE p.account_id = 'acc-2' ORDER BY t.transaction_id");
    assert.deepEqual(rows.map((r) => r.status), ['PAYMENT_FAILURE', 'SUCCESS']);
    const [s] = await warehouse("SELECT s.state, s.cancelled_date::VARCHAR AS c, a.name FROM raw.subscriptions s JOIN raw.accounts a ON a.account_id = s.account_id WHERE s.subscription_id = 'sub-2'");
    assert.deepEqual(s, { state: 'CANCELLED', c: '2026-12-21', name: 'Bo Lind' });
    const [i] = await warehouse("SELECT balance, items FROM raw.invoices WHERE invoice_id = 'inv-2'");
    assert.equal(i.balance, 0);
    assert.match(String(i.items), /RECURRING/);
  },
});
