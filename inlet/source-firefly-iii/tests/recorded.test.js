'use strict';
// End to end against recorded Firefly III answers (tests/recorded/fireflyApi.js,
// sample data written by hand in the shape of the Firefly III API reference,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new transaction and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFireflyApi, ORIGIN } = require('./recorded/fireflyApi');
const connector = require('../main');

const api = createFireflyApi();

runRecordedApiSuite({
  name: 'Firefly III',
  type: 'source-firefly-iii',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: `${ORIGIN}/`, access_token: ` ${api.token} `, lookback_days: 3 },
  badConfig: { base_url: ORIGIN, access_token: 'wrong' },
  badMessage: /Firefly III refused the access token \(Unauthenticated\.\)/,
  streams: ['accounts', 'transactions', 'budgets', 'categories', 'tags', 'bills'],
  // 120 groups, 12 of them with two splits.
  first: { accounts: 2, transactions: 132, budgets: 1, categories: 1, tags: 1, bills: 1 },
  // From three days before the newest date read: the last four days and the new one.
  second: { accounts: 2, transactions: 5, budgets: 1, categories: 1, tags: 1, bills: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/transactions' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.transactions'), 133);
    const [t] = await warehouse("SELECT group_id AS g, group_title AS gt, amount AS a, budget_name AS b, json_extract_string(tags, '$[0]') AS tag FROM raw.transactions WHERE transaction_journal_id = 5001");
    assert.deepEqual({ ...t }, { g: 900n, gt: 'Split 0', a: 12.5, b: 'Food', tag: 'weekly' });
    const [a] = await warehouse('SELECT name AS n, current_balance AS b, include_net_worth AS w FROM raw.accounts WHERE id = 1');
    assert.deepEqual({ ...a }, { n: 'Checking', b: 1234.56, w: true });
  },
});
