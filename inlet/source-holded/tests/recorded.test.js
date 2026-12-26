'use strict';
// End to end against recorded Holded answers (tests/recorded/holdedApi.js,
// sample data written by hand in the shape of Holded's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new invoice and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHoldedApi, ORIGIN } = require('./recorded/holdedApi');
const connector = require('../main');

const api = createHoldedApi();

runRecordedApiSuite({
  name: 'Holded',
  type: 'source-holded',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' hd_recorded_key ' },
  badConfig: { api_key: 'hd_wrong' },
  badMessage: /Holded refused the API key \(Invalid API key\)/,
  streams: ['contacts', 'products', 'invoices', 'estimates', 'purchases', 'leads', 'projects'],
  first: { contacts: 620, products: 1, invoices: 30, estimates: 4, purchases: 6, leads: 1, projects: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { contacts: 620, products: 1, invoices: 31, estimates: 4, purchases: 6, leads: 1, projects: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/invoicing/v1/contacts' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.invoices'), 31);
    const [i] = await warehouse("SELECT doc_number AS d, payments_pending::INTEGER AS p, json_extract(products, '$[0].units')::INTEGER AS u, date IS NOT NULL AS t FROM raw.invoices WHERE id = 'inv9'");
    assert.deepEqual({ ...i }, { d: 'INV0009', p: 121, u: 2, t: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE type = 'supplier'"), 124);
  },
});
