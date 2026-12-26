'use strict';
// End to end against recorded Invoiced answers (tests/recorded/invoicedApi.js,
// sample data written by hand in the shape of Invoiced's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// invoice and a renamed customer, and an incremental sync that reads only them.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createInvoicedApi, ORIGIN } = require('./recorded/invoicedApi');
const connector = require('../main');

const api = createInvoicedApi();

runRecordedApiSuite({
  name: 'Invoiced',
  type: 'source-invoiced',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Invoiced refused the API key \(Invalid API key: wrong\)/,
  streams: ['customers', 'invoices', 'credit_notes', 'payments', 'subscriptions'],
  first: { customers: 2, invoices: 215, credit_notes: 1, payments: 1, subscriptions: 1 },
  // Only what changed after the saved cursor.
  second: { customers: 1, invoices: 1, credit_notes: 0, payments: 0, subscriptions: 0 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/invoices' && r.query.get('page') === '3'));
    assert.ok(requests.some((r) => r.path === '/invoices' && r.query.get('updated_after') === '1767607414'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.invoices'), 216);
    const [r] = await warehouse('SELECT name AS n FROM raw.customers WHERE id = 15444');
    assert.deepEqual({ ...r }, { n: 'Acme Corporation' });
  },
});
