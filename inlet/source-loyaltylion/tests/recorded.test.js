'use strict';
// End to end against recorded LoyaltyLion answers (tests/recorded/loyaltylionApi.js,
// sample data written by hand in the shape of LoyaltyLion's API v2 reference,
// not captured from a real program): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new customer and activity, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLoyaltyLionApi, ORIGIN } = require('./recorded/loyaltylionApi');
const connector = require('../main');

const api = createLoyaltyLionApi();

runRecordedApiSuite({
  name: 'LoyaltyLion',
  type: 'source-loyaltylion',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /LoyaltyLion refused the API key \(Invalid API key\)/,
  streams: ['customers', 'activities', 'transactions'],
  first: { customers: 620, activities: 3, transactions: 2 },
  // From an hour before the last one read: the last customer, activity and
  // transaction again, with the new customer and activity.
  second: { customers: 2, activities: 2, transactions: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/customers' && r.query.get('cursor') === 'c500'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.customers'), 621);
    const [c] = await warehouse('SELECT loyalty_tier AS t, points_approved::INT AS p FROM raw.customers WHERE id = 3');
    assert.deepEqual({ ...c }, { t: 'Silver', p: 30 });
    const [a] = await warehouse('SELECT value::INT AS v, customer_id::INT AS c, rule_name AS r FROM raw.activities WHERE id = 4');
    assert.deepEqual({ ...a }, { v: -100, c: 621, r: null });
    const [t] = await warehouse('SELECT activity_id::INT AS a, resource FROM raw.transactions WHERE id = 2');
    assert.deepEqual({ ...t }, { a: 2, resource: 'activity' });
  },
});
