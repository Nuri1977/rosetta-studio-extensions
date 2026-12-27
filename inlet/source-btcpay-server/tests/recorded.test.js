'use strict';
// End to end against recorded BTCPay Server answers
// (tests/recorded/btcpayApi.js, sample data written by hand in the shape of
// the Greenfield API reference, not captured from a real server): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// busy answer on the way), then a settled and a new invoice and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBtcpayApi, ORIGIN } = require('./recorded/btcpayApi');
const connector = require('../main');

const api = createBtcpayApi();

runRecordedApiSuite({
  name: 'BTCPay Server',
  type: 'source-btcpay-server',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://btcpay.example.com/ ', api_key: ` ${api.key} ` },
  badConfig: { url: 'https://btcpay.example.com', api_key: 'wrong' },
  badMessage: /BTCPay Server refused the API key/,
  streams: ['stores', 'invoices', 'payment_requests', 'pull_payments'],
  first: { stores: 2, invoices: 3, payment_requests: 1, pull_payments: 1 },
  // Every stream is read whole again.
  second: { stores: 2, invoices: 4, payment_requests: 1, pull_payments: 1 },
  after: async ({ warehouse }) => {
    const [i] = await warehouse("SELECT status, store_id, amount::DOUBLE AS amount, order_id FROM raw.invoices WHERE id = 'InvA2'");
    assert.deepEqual(i, { status: 'Settled', store_id: 'StoreA111', amount: 3.2, order_id: 'O-InvA2' });
    const [p] = await warehouse("SELECT store_id FROM raw.pull_payments WHERE id = 'PpB1'");
    assert.deepEqual(p, { store_id: 'StoreB222' });
  },
});
