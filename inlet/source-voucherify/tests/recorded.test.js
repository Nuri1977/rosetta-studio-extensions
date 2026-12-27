'use strict';
// End to end against recorded Voucherify answers (tests/recorded/voucherifyApi.js,
// sample data written by hand in the shape of Voucherify's API documentation,
// not captured from a real project): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a switched-off voucher and a new redemption, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createVoucherifyApi, ORIGIN } = require('./recorded/voucherifyApi');
const connector = require('../main');

const api = createVoucherifyApi();

runRecordedApiSuite({
  name: 'Voucherify',
  type: 'source-voucherify',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { app_id: ` ${api.id} `, app_token: api.token, region: 'us' },
  badConfig: { app_id: api.id, app_token: 'wrong', region: 'us' },
  badMessage: /Voucherify refused the application keys \(Unauthorized\)/,
  streams: ['campaigns', 'vouchers', 'customers', 'redemptions', 'orders', 'products'],
  first: { campaigns: 1, vouchers: 250, customers: 2, redemptions: 36, orders: 1, products: 1 },
  // Redemptions after the saved cursor; the rest whole.
  second: { campaigns: 1, vouchers: 250, customers: 2, redemptions: 1, orders: 1, products: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/vouchers' && r.query.get('page') === '3' && r.query.get('limit') === '100'));
    assert.ok(requests.some((r) => r.path === '/v1/redemptions' && r.query.get('created_at[after]')));
    const [v] = await warehouse("SELECT active, redeemed_quantity::INTEGER AS redeemed_quantity, campaign_id FROM raw.vouchers WHERE code = 'WINTER-3'");
    assert.deepEqual(v, { active: false, redeemed_quantity: 0, campaign_id: 'camp_1' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.redemptions WHERE result = 'FAILURE'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.redemptions'), 37);
  },
});
