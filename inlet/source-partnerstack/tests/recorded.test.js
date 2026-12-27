'use strict';
// End to end against recorded PartnerStack answers
// (tests/recorded/partnerstackApi.js, sample data written by hand in the shape
// of PartnerStack's Vendor API v2 reference, not captured from a real
// program): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one busy answer on the way), then a new transaction and a
// paid reward and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPartnerstackApi, ORIGIN } = require('./recorded/partnerstackApi');
const connector = require('../main');

const api = createPartnerstackApi();

runRecordedApiSuite({
  name: 'PartnerStack',
  type: 'source-partnerstack',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { public_key: ` ${api.pk} `, secret_key: api.sk },
  badConfig: { public_key: api.pk, secret_key: 'wrong' },
  badMessage: /PartnerStack refused the keys/,
  streams: ['partnerships', 'customers', 'transactions', 'rewards', 'deals', 'groups'],
  first: { partnerships: 3, customers: 1, transactions: 2, rewards: 1, deals: 1, groups: 1 },
  second: { partnerships: 3, customers: 1, transactions: 3, rewards: 1, deals: 1, groups: 1 },
  after: async ({ warehouse }) => {
    const [r] = await warehouse("SELECT reward_status, amount::INTEGER AS amount FROM raw.rewards WHERE key = 'rwd_1'");
    assert.deepEqual(r, { reward_status: 'paid', amount: 1980 });
    const rows = await warehouse('SELECT key, partnership_key, created_at::VARCHAR AS t FROM raw.transactions ORDER BY created_at');
    assert.deepEqual(rows.map((x) => x.key), ['txn_1', 'txn_2', 'txn_3']);
    assert.match(rows[0].t, /^2026-12-12 10:00:00/);
  },
});
