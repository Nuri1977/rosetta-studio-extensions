'use strict';
// End to end against recorded Splitwise answers (tests/recorded/splitwiseApi.js,
// sample data written by hand in the shape of Splitwise's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and a deleted expense and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSplitwiseApi, ORIGIN } = require('./recorded/splitwiseApi');
const connector = require('../main');

const api = createSplitwiseApi();

runRecordedApiSuite({
  name: 'Splitwise',
  type: 'source-splitwise',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2025-12-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Splitwise refused the API key \(Invalid API request: you are not logged in\)/,
  streams: ['current_user', 'groups', 'friends', 'expenses', 'categories'],
  first: { current_user: 1, groups: 2, friends: 1, expenses: 230, categories: 2 },
  second: { current_user: 1, groups: 2, friends: 1, expenses: 2, categories: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v3.0/get_expenses' && r.query.get('offset') === '200'), 'pages through the expenses');
    const [e] = await warehouse('SELECT description AS d, cost::DOUBLE AS c, category_name AS k, deleted_at IS NOT NULL AS del FROM raw.expenses WHERE id = 9004');
    assert.deepEqual({ ...e }, { d: 'Dinner 4, fixed', c: 12, k: 'Dining out', del: true });
    assert.equal(await n('SELECT count(DISTINCT id) AS n FROM raw.expenses'), 231);
    assert.equal(await n('SELECT count(*) AS n FROM raw.expenses WHERE friendship_id = 501 AND group_id IS NULL'), 77);
  },
});
