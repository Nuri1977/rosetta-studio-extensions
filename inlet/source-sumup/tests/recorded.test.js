'use strict';
// End to end against recorded SumUp answers (tests/recorded/sumupApi.js,
// sample data written by hand in the shape of SumUp's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new transaction and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSumupApi, ORIGIN } = require('./recorded/sumupApi');
const connector = require('../main');

const api = createSumupApi();

runRecordedApiSuite({
  name: 'SumUp',
  type: 'source-sumup',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' sup_sk_recorded ', merchant_code: ' mh4h92c7 ' },
  badConfig: { api_key: 'sup_sk_wrong', merchant_code: 'MH4H92C7' },
  badMessage: /SumUp refused the API key \(Invalid access token\)/,
  streams: ['transactions', 'payouts', 'readers', 'checkouts'],
  first: { transactions: 250, payouts: 12, readers: 1, checkouts: 1 },
  // Transactions from an hour before the newest one saved: the two newest and
  // the new one; the rest are read whole again.
  second: { transactions: 3, payouts: 12, readers: 1, checkouts: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/transactions/history') && r.query.get('oldest_ref') === 'tx-199'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.transactions'), 251);
    const [t] = await warehouse("SELECT type AS t, status AS s, card_type AS c FROM raw.transactions WHERE id = 'tx-60'");
    assert.deepEqual(t, { t: 'REFUND', s: 'FAILED', c: 'MASTERCARD' });
    const [p] = await warehouse('SELECT sum(fee)::DOUBLE AS f FROM raw.payouts');
    assert.equal(Math.round(p.f * 10), 384);
  },
});
