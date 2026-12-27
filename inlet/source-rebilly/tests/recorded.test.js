'use strict';
// End to end against recorded Rebilly answers (tests/recorded/rebillyApi.js,
// sample data written by hand in the shape of Rebilly's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and an edited customer and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRebillyApi, ORIGIN } = require('./recorded/rebillyApi');
const connector = require('../main');

const api = createRebillyApi();

runRecordedApiSuite({
  name: 'Rebilly',
  type: 'source-rebilly',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { organization_id: ` ${api.org} `, api_key: ` ${api.key} `, start_date: '2026-01-01' },
  badConfig: { organization_id: api.org, api_key: 'wrong' },
  badMessage: /Rebilly refused the API key for organization acme-org-recorded \(Invalid API key\)/,
  streams: ['customers', 'transactions', 'invoices', 'products', 'plans'],
  first: { customers: 230, transactions: 120, invoices: 60, products: 1, plans: 1 },
  second: { customers: 3, transactions: 1, invoices: 1, products: 1, plans: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/customers') && /^updatedTime:2026-01-01T00:00:00(\.000)?Z\.\./.test(r.query.get('filter') || '')), 'reads customers in windows from the start date');
    const [c] = await warehouse("SELECT email AS e, lifetime_revenue_usd::INT AS r FROM raw.customers WHERE id = 'cus_11'");
    assert.deepEqual({ ...c }, { e: 'buyer11@new.example', r: 110 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.customers'), 231);
    assert.equal(await n("SELECT count(*) AS n FROM raw.invoices WHERE status = 'past-due'"), 12);
  },
});
