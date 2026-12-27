'use strict';
// End to end against recorded Akaunting answers (tests/recorded/akauntingApi.js,
// sample data written by hand in the shape of Akaunting's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new invoice and contact and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAkauntingApi, ORIGIN } = require('./recorded/akauntingApi');
const connector = require('../main');

const api = createAkauntingApi();

runRecordedApiSuite({
  name: 'Akaunting',
  type: 'source-akaunting',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, email: ` ${api.email} `, password: api.password, company_id: 1 },
  badConfig: { url: ORIGIN, email: api.email, password: 'wrong' },
  badMessage: /Akaunting refused the email and password/,
  streams: ['accounts', 'categories', 'contacts', 'items', 'invoices', 'bills', 'transactions', 'taxes', 'currencies'],
  first: { accounts: 1, categories: 2, contacts: 2, items: 1, invoices: 2, bills: 1, transactions: 1, taxes: 1, currencies: 1 },
  // Every stream is read whole each time.
  second: { accounts: 1, categories: 2, contacts: 3, items: 1, invoices: 3, bills: 1, transactions: 1, taxes: 1, currencies: 1 },
  after: async ({ warehouse }) => {
    const [i] = await warehouse("SELECT i.status, i.amount, c.name FROM raw.invoices i JOIN raw.contacts c ON c.id = i.contact_id WHERE i.document_number = 'INV-00003'");
    assert.deepEqual(i, { status: 'paid', amount: 120, name: 'Acme' });
    const [a] = await warehouse('SELECT current_balance FROM raw.accounts');
    assert.deepEqual(a, { current_balance: 1250.5 });
  },
});
