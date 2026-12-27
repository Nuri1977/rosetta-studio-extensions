'use strict';
// End to end against recorded YNAB answers (tests/recorded/ynabApi.js, sample
// data written by hand in the shape of YNAB's API documentation, not captured
// from a real account): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new and an
// edited transaction and a second sync, which reads the look-back window again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createYnabApi, ORIGIN } = require('./recorded/ynabApi');
const connector = require('../main');

const api = createYnabApi();

runRecordedApiSuite({
  name: 'YNAB',
  type: 'source-ynab',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} `, budget_id: '', lookback_days: 30 },
  badConfig: { access_token: 'wrong' },
  badMessage: /YNAB refused the access token \(Unauthorized\)/,
  streams: ['budgets', 'accounts', 'category_groups', 'categories', 'payees', 'months', 'transactions'],
  first: { budgets: 1, accounts: 2, category_groups: 2, categories: 3, payees: 4, months: 3, transactions: 400 },
  second: { budgets: 1, accounts: 2, category_groups: 2, categories: 3, payees: 4, months: 3, transactions: 63 },
  after: async ({ n, warehouse, requests }) => {
    const tx = requests.filter((r) => r.path === '/v1/budgets/last-used/transactions');
    assert.ok(tx.some((r) => r.query.get('since_date') === '2026-06-19'), 'reads 30 days again before the newest date');
    const [t] = await warehouse("SELECT memo AS m, amount::INT AS a, strftime(date, '%Y-%m-%d') AS d FROM raw.transactions WHERE id = 't-360'");
    assert.deepEqual({ ...t }, { m: 'Birthday cake', a: -42000, d: '2026-06-30' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.categories WHERE category_group_name = 'Everyday'"), 2);
    assert.equal(await n('SELECT count(*) AS n FROM raw.months'), 3);
  },
});
