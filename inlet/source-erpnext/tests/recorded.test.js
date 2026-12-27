'use strict';
// End to end against recorded ERPNext answers (tests/recorded/erpnextApi.js,
// sample data written by hand in the shape of the Frappe REST documentation,
// not captured from a real site): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new customer and item, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createErpnextApi, ORIGIN } = require('./recorded/erpnextApi');
const connector = require('../main');

const api = createErpnextApi();

runRecordedApiSuite({
  name: 'ERPNext',
  type: 'source-erpnext',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { site_url: `${ORIGIN}/`, api_key: api.key, api_secret: ` ${api.secret} ` },
  badConfig: { site_url: ORIGIN, api_key: api.key, api_secret: 'wrong' },
  badMessage: /ERPNext refused the API key or secret \(frappe\.exceptions\.AuthenticationError\)/,
  streams: ['customers', 'suppliers', 'items', 'sales_orders', 'sales_invoices'],
  first: { customers: 101, suppliers: 1, items: 1, sales_orders: 1, sales_invoices: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { customers: 102, suppliers: 1, items: 2, sales_orders: 1, sales_invoices: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/resource/Customer' && r.query.get('limit_start') === '100'));
    const [c] = await warehouse("SELECT customer_type, disabled, creation FROM raw.customers WHERE name = 'CUST-0004'");
    assert.deepEqual(c, { customer_type: 'Individual', disabled: false, creation: '2026-10-05 08:00:00.000000' });
    const [i] = await warehouse("SELECT CAST(grand_total AS DOUBLE) AS g, CAST(outstanding_amount AS DOUBLE) AS o, CAST(posting_date AS VARCHAR) AS d, CAST(docstatus AS INTEGER) AS s FROM raw.sales_invoices");
    assert.deepEqual(i, { g: 59.5, o: 59.5, d: '2026-10-11', s: 1 });
  },
});
