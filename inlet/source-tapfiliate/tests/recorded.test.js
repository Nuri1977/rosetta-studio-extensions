'use strict';
// End to end against recorded Tapfiliate answers (tests/recorded/tapfiliateApi.js,
// sample data written by hand in the shape of Tapfiliate's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// an approved commission and a new conversion, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTapfiliateApi, ORIGIN } = require('./recorded/tapfiliateApi');
const connector = require('../main');

const api = createTapfiliateApi();

runRecordedApiSuite({
  name: 'Tapfiliate',
  type: 'source-tapfiliate',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Tapfiliate refused the API key \(Invalid API key\)/,
  streams: ['programs', 'affiliates', 'affiliate_groups', 'customers', 'conversions', 'commissions', 'payments'],
  first: { programs: 1, affiliates: 60, affiliate_groups: 1, customers: 2, conversions: 40, commissions: 40, payments: 1 },
  // Conversions from the saved cursor (the last one again, as the filter is gte); the rest whole.
  second: { programs: 1, affiliates: 60, affiliate_groups: 1, customers: 2, conversions: 2, commissions: 40, payments: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/1.6/affiliates/' && r.query.get('page') === '3'));
    assert.ok(requests.some((r) => r.path === '/1.6/conversions/' && /^\d{4}-\d\d-\d\d$/.test(r.query.get('date_from') || '')));
    const [c] = await warehouse('SELECT approved, final, affiliate_id, conversion_id::INTEGER AS conversion_id FROM raw.commissions WHERE id = 935');
    assert.deepEqual(c, { approved: true, final: true, affiliate_id: 'aff0', conversion_id: 535 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.affiliates WHERE company_name IS NOT NULL AND country = 'DE'"), 30);
    assert.equal(await n('SELECT count(*) AS n FROM raw.conversions'), 41);
  },
});
