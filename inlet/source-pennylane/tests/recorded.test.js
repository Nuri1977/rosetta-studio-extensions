'use strict';
// End to end against recorded Pennylane answers (tests/recorded/pennylaneApi.js,
// sample data written by hand in the shape of Pennylane's API v2 reference,
// not captured from a real company): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new invoice and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPennylaneApi, ORIGIN } = require('./recorded/pennylaneApi');
const connector = require('../main');

const api = createPennylaneApi();

runRecordedApiSuite({
  name: 'Pennylane',
  type: 'source-pennylane',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ' pl_recorded_token ' },
  badConfig: { api_token: 'pl_wrong' },
  badMessage: /Pennylane refused the API token \(Invalid token\)/,
  streams: ['customers', 'suppliers', 'products', 'customer_invoices', 'supplier_invoices'],
  first: { customers: 140, suppliers: 1, products: 1, customer_invoices: 230, supplier_invoices: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { customers: 140, suppliers: 1, products: 1, customer_invoices: 231, supplier_invoices: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/external/v2/customer_invoices' && r.query.get('cursor') === Buffer.from('200').toString('base64')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.customer_invoices'), 231);
    const [i] = await warehouse("SELECT customer_id::INTEGER AS c, remaining_amount AS r, amount AS a, paid AS p, deadline::VARCHAR AS d FROM raw.customer_invoices WHERE id = 7008");
    assert.equal(i.c, 508);
    assert.equal(Number(i.r), 960);
    assert.equal(Number(i.a), 960);
    assert.equal(i.p, false);
    assert.match(i.d, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(await n('SELECT count(*) AS n FROM raw.supplier_invoices WHERE supplier_id = 900'), 1);
  },
});
