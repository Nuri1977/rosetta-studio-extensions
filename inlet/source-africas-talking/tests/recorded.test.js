'use strict';
// End to end against recorded Africa's Talking answers (tests/recorded/atApi.js,
// sample data written by hand in the shape of the Africa's Talking API
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer
// and paging on the way), then two new messages and a second sync from the
// saved message ID. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAtApi, ORIGIN, KEY, USER } = require('./recorded/atApi');
const connector = require('../main');

const api = createAtApi();

runRecordedApiSuite({
  name: "Africa's Talking",
  type: 'source-africas-talking',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { username: USER, api_key: KEY, short_code: '12345', keyword: 'news' },
  badConfig: { username: USER, api_key: 'wrong' },
  badMessage: /supplied authentication is invalid/,
  streams: ['balance', 'messages', 'subscriptions'],
  first: { balance: 1, messages: 3, subscriptions: 2 },
  second: { balance: 1, messages: 2, subscriptions: 0 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/version1/messaging' && r.query.get('lastReceivedId') === '102'), 'goes on after the saved message');
    const [h] = await warehouse('SELECT count(*)::INT AS n, max(id)::INT AS id, max(date)::VARCHAR AS d FROM raw.messages');
    assert.deepEqual({ ...h }, { n: 5, id: 104, d: '2026-12-24 10:00:00+00' });
    const [b] = await warehouse('SELECT currency, amount FROM raw.balance');
    assert.deepEqual({ ...b }, { currency: 'KES', amount: 1785.5 });
  },
});
