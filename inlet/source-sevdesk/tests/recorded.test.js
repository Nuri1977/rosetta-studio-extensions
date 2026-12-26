'use strict';
// End to end against recorded sevDesk answers (tests/recorded/sevdeskApi.js,
// sample data written by hand in the shape of sevDesk's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new invoice and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSevdeskApi, ORIGIN } = require('./recorded/sevdeskApi');
const connector = require('../main');

const api = createSevdeskApi();

runRecordedApiSuite({
  name: 'sevDesk',
  type: 'source-sevdesk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ' sd_recorded_token ' },
  badConfig: { api_token: 'sd_wrong' },
  badMessage: /sevDesk refused the API token \(Authentication required\)/,
  streams: ['contacts', 'invoices', 'orders', 'vouchers', 'parts'],
  first: { contacts: 150, invoices: 230, orders: 1, vouchers: 3, parts: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { contacts: 150, invoices: 231, orders: 1, vouchers: 3, parts: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/Invoice' && r.query.get('offset') === '200'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.invoices'), 231);
    const [i] = await warehouse("SELECT contact_id AS c, status::INTEGER AS s, sum_gross AS g, pay_date IS NULL AS u FROM raw.invoices WHERE id = '8006'");
    assert.deepEqual({ ...i, g: Number(i.g) }, { c: '3006', s: 200, g: 119, u: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE category_id = '2'"), 50);
  },
});
