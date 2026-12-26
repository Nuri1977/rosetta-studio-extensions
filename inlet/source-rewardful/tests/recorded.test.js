'use strict';
// End to end against recorded Rewardful answers (tests/recorded/rewardfulApi.js,
// sample data written by hand in the shape of the Rewardful REST API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new referral and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRewardfulApi, ORIGIN } = require('./recorded/rewardfulApi');
const connector = require('../main');

const api = createRewardfulApi();

runRecordedApiSuite({
  name: 'Rewardful',
  type: 'source-rewardful',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_secret: ` ${api.key} ` },
  badConfig: { api_secret: 'wrong' },
  badMessage: /Rewardful refused the API secret \(Invalid API Secret\.\)/,
  streams: ['affiliates', 'referrals', 'commissions'],
  first: { affiliates: 1, referrals: 215, commissions: 1 },
  // Every stream is read whole again, with the new referral.
  second: { affiliates: 1, referrals: 216, commissions: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/referrals' && r.query.get('page') === '3'));
    assert.ok(!requests.some((r) => r.path === '/v1/referrals' && r.query.get('page') === '4'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.referrals WHERE conversion_state = 'conversion'"), 108);
    const [r] = await warehouse('SELECT affiliate_id AS a, amount::INTEGER AS m FROM raw.commissions');
    assert.deepEqual({ ...r }, { a: 'd0ed8392-8880-4f39-8715-60230f9eceab', m: 3000 });
  },
});
