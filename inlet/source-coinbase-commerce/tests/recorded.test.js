'use strict';
// End to end against recorded Coinbase Commerce answers
// (tests/recorded/coinbaseCommerceApi.js, sample data written by hand in the
// shape of the Coinbase Commerce API documentation, not captured from a real
// account): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new charge, a paid
// invoice and a new event, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinbaseCommerceApi, ORIGIN } = require('./recorded/coinbaseCommerceApi');
const connector = require('../main');

const api = createCoinbaseCommerceApi();

runRecordedApiSuite({
  name: 'Coinbase Commerce',
  type: 'source-coinbase-commerce',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Coinbase Commerce refused the API key \(No such API key\.\)/,
  streams: ['charges', 'checkouts', 'invoices', 'events'],
  first: { charges: 230, checkouts: 6, invoices: 104, events: 312 },
  second: { charges: 231, checkouts: 6, invoices: 104, events: 313 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/charges' && r.query.get('starting_after') === 'chg-0200'), 'follows next_uri');
    const [c] = await warehouse("SELECT status, local_amount, local_currency FROM raw.charges WHERE id = 'chg-0003'");
    assert.deepEqual({ ...c }, { status: 'COMPLETED', local_amount: 4.5, local_currency: 'USD' });
    const [i] = await warehouse("SELECT status, charge_id FROM raw.invoices WHERE id = 'inv-3'");
    assert.deepEqual({ ...i }, { status: 'PAID', charge_id: null });
  },
});
