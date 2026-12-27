'use strict';
// End to end against recorded Fakturownia answers
// (tests/recorded/fakturowniaApi.js, sample data written by hand in the shape
// of Fakturownia's API documentation, not captured from a real account):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one busy answer on the way), then a paid invoice and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFakturowniaApi, ORIGIN } = require('./recorded/fakturowniaApi');
const connector = require('../main');

const api = createFakturowniaApi();

runRecordedApiSuite({
  name: 'Fakturownia',
  type: 'source-fakturownia',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { domain: ' https://acme.fakturownia.pl/ ', api_token: ` ${api.token} ` },
  badConfig: { domain: 'acme', api_token: 'wrong' },
  badMessage: /Fakturownia refused the API token/,
  streams: ['invoices', 'clients', 'products', 'payments'],
  first: { invoices: 3, clients: 2, products: 1, payments: 1 },
  // Every stream is read whole again.
  second: { invoices: 3, clients: 2, products: 1, payments: 2 },
  after: async ({ warehouse }) => {
    const [i] = await warehouse('SELECT status, paid::DOUBLE AS paid, price_gross::DOUBLE AS gross FROM raw.invoices WHERE id = 9001');
    assert.deepEqual(i, { status: 'paid', paid: 1230, gross: 1230 });
    const [p] = await warehouse('SELECT invoice_id::INTEGER AS invoice_id FROM raw.payments WHERE id = 32');
    assert.deepEqual(p, { invoice_id: 9001 });
  },
});
