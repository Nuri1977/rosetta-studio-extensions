'use strict';
// End to end against recorded Loyverse answers (tests/recorded/loyverseApi.js,
// sample data written by hand in the shape of the Loyverse API v1.0, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (three pages of receipts through the cursor, with
// one 429 answer on the way), then a cancelled receipt, a new one and a change
// of stock, and a second sync that reads one day back.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLoyverseApi, ORIGIN } = require('./recorded/loyverseApi');
const connector = require('../main');

const api = createLoyverseApi();

runRecordedApiSuite({
  name: 'Loyverse',
  type: 'source-loyverse',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} `, start_date: '2026-12-01', lookback_days: 1 },
  badConfig: { access_token: 'wrong' },
  badMessage: /Loyverse refused the access token \(The access token is invalid\)/,
  streams: ['receipts', 'items', 'customers', 'categories', 'stores', 'employees', 'inventory'],
  first: { receipts: 600, items: 3, customers: 2, categories: 1, stores: 2, employees: 1, inventory: 6 },
  // Receipts from one day before the last change saved (6000 min): 145 of the old ones, and two changed.
  second: { receipts: 147, items: 3, customers: 2, categories: 1, stores: 2, employees: 1, inventory: 6 },
  after: async ({ warehouse, n }) => {
    const [r] = await warehouse("SELECT cancelled_at IS NOT NULL AS cancelled, store_id, total_money FROM raw.receipts WHERE receipt_number = '1-1010'");
    assert.deepEqual(r, { cancelled: true, store_id: 'st-2', total_money: 15.5 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.receipts'), 601);
    assert.equal(await n("SELECT count(*) AS n FROM raw.receipts WHERE receipt_type = 'REFUND'"), 24);
    assert.equal(await n("SELECT in_stock AS n FROM raw.inventory WHERE variant_id = 'va-1' AND store_id = 'st-1'"), 19);
    assert.match(api.mins[0], /^2026-12-01T00:00:00(\.000)?Z$/);
  },
});
