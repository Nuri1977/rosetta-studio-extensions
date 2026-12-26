'use strict';
// End to end against recorded Elorus answers (tests/recorded/elorusApi.js,
// sample data written by hand in the shape of Elorus's API documentation, not
// captured from a real organization): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new invoice and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createElorusApi, ORIGIN } = require('./recorded/elorusApi');
const connector = require('../main');

const api = createElorusApi();

runRecordedApiSuite({
  name: 'Elorus',
  type: 'source-elorus',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, organization_id: api.org },
  badConfig: { api_key: 'wrong', organization_id: api.org },
  badMessage: /Elorus refused the API key or organization \(Invalid token\.\)/,
  streams: ['contacts', 'invoices', 'estimates', 'expenses', 'products'],
  first: { contacts: 2, invoices: 215, estimates: 1, expenses: 1, products: 1 },
  // Every stream is read whole again, with the new invoice.
  second: { contacts: 2, invoices: 216, estimates: 1, expenses: 1, products: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1.2/invoices/' && r.query.get('page') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.contacts WHERE is_supplier'), 1);
    const [r] = await warehouse('SELECT supplier_display_name AS s, total AS t FROM raw.expenses');
    assert.deepEqual({ ...r }, { s: 'Eleni Papa', t: '62.00' });
  },
});
