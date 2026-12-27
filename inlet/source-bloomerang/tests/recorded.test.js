'use strict';
// End to end against recorded Bloomerang answers (tests/recorded/bloomerangApi.js,
// sample data written by hand in the shape of Bloomerang's API documentation,
// not captured from a real database): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and a changed constituent and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBloomerangApi, ORIGIN } = require('./recorded/bloomerangApi');
const connector = require('../main');

const api = createBloomerangApi();

runRecordedApiSuite({
  name: 'Bloomerang',
  type: 'source-bloomerang',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Bloomerang refused the API key \(Invalid API key\.\)/,
  streams: ['constituents', 'transactions', 'funds', 'campaigns', 'appeals', 'interactions'],
  first: { constituents: 120, transactions: 75, funds: 2, campaigns: 1, appeals: 3, interactions: 4 },
  second: { constituents: 3, transactions: 1, funds: 2, campaigns: 1, appeals: 3, interactions: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/constituents' && r.query.get('skip') === '100'), 'follows skip');
    const [c] = await warehouse("SELECT primary_email AS e, primary_city AS c, account_number AS a, created_date IS NOT NULL AS d FROM raw.constituents WHERE id = 1001");
    assert.deepEqual({ ...c }, { e: 'pat1@doe.example', c: 'Springfield', a: 501n, d: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.constituents WHERE last_name = 'Renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.transactions WHERE credit_card_last_four_digits = '4242'"), 38);
  },
});
