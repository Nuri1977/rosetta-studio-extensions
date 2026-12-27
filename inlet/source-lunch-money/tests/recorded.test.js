'use strict';
// End to end against recorded Lunch Money answers (tests/recorded/lunchMoneyApi.js,
// sample data written by hand in the shape of Lunch Money's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and an edited transaction and a second sync, which reads the
// look-back window again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLunchMoneyApi, ORIGIN } = require('./recorded/lunchMoneyApi');
const connector = require('../main');

const api = createLunchMoneyApi();

runRecordedApiSuite({
  name: 'Lunch Money',
  type: 'source-lunch-money',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} `, start_date: '2026-01-01', lookback_days: 30 },
  badConfig: { access_token: 'wrong' },
  badMessage: /Lunch Money refused the access token \(Access token does not exist\.\)/,
  streams: ['transactions', 'categories', 'tags', 'assets', 'plaid_accounts'],
  first: { transactions: 900, categories: 3, tags: 2, assets: 1, plaid_accounts: 1 },
  second: { transactions: 94, categories: 3, tags: 2, assets: 1, plaid_accounts: 1 },
  after: async ({ n, warehouse, requests }) => {
    const tx = requests.filter((r) => r.path === '/v1/transactions');
    assert.ok(tx.some((r) => r.query.get('offset') === '500'), 'pages through the transactions');
    assert.ok(tx.some((r) => r.query.get('start_date') === '2026-09-27'), 'reads 30 days again before the newest date');
    const [t] = await warehouse("SELECT notes AS s, amount::DOUBLE AS a, strftime(date, '%Y-%m-%d') AS d FROM raw.transactions WHERE id = 50870");
    assert.deepEqual({ ...t }, { s: 'Split with Ivo', a: 35, d: '2026-10-18' });
    assert.equal(await n('SELECT count(DISTINCT id) AS n FROM raw.transactions'), 901);
    assert.equal(await n('SELECT count(*) AS n FROM raw.categories WHERE is_group'), 1);
  },
});
