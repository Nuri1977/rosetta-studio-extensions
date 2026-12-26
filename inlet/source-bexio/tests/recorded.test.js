'use strict';
// End to end against recorded Bexio answers (tests/recorded/bexioApi.js, sample
// data written by hand in the shape of Bexio's API reference, not captured from
// a real company): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new invoice and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBexioApi, ORIGIN } = require('./recorded/bexioApi');
const connector = require('../main');

const api = createBexioApi();

runRecordedApiSuite({
  name: 'Bexio',
  type: 'source-bexio',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Bexio refused the token \(The provided access token is invalid\)/,
  streams: ['contacts', 'invoices', 'orders', 'quotes', 'articles'],
  first: { contacts: 2, invoices: 1050, orders: 1, quotes: 2, articles: 1 },
  // Every stream is read whole again, with the new invoice.
  second: { contacts: 2, invoices: 1051, orders: 1, quotes: 2, articles: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/2.0/kb_invoice' && r.query.get('offset') === '1000'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE city = 'Bern'"), 1);
    const [r] = await warehouse("SELECT document_nr AS d, total AS t, updated_at AS u FROM raw.orders");
    assert.deepEqual({ ...r }, { d: 'AU-00001', t: '107.700000', u: '2026-01-05 10:00:00' });
  },
});
