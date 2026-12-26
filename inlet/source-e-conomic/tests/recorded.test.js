'use strict';
// End to end against recorded e-conomic answers (tests/recorded/economicApi.js,
// sample data written by hand in the shape of e-conomic's REST API
// documentation, not captured from a real agreement): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new booked invoice and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEconomicApi, ORIGIN } = require('./recorded/economicApi');
const connector = require('../main');

const api = createEconomicApi();

runRecordedApiSuite({
  name: 'e-conomic',
  type: 'source-e-conomic',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { app_secret_token: ` ${api.app} `, agreement_grant_token: api.grant },
  badConfig: { app_secret_token: api.app, agreement_grant_token: 'wrong' },
  badMessage: /e-conomic refused the tokens \(Unauthorized\)/,
  streams: ['customers', 'suppliers', 'products', 'booked_invoices', 'accounts'],
  first: { customers: 2, suppliers: 1, products: 1, booked_invoices: 215, accounts: 2 },
  // Every stream is read whole again, with the new invoice.
  second: { customers: 2, suppliers: 1, products: 1, booked_invoices: 216, accounts: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/invoices/booked' && r.query.get('skippages') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.customers WHERE barred'), 1);
    const [r] = await warehouse("SELECT name AS n, vat_code AS v FROM raw.accounts WHERE account_number = 1010");
    assert.deepEqual({ ...r }, { n: 'Sales', v: 'U25' });
  },
});
