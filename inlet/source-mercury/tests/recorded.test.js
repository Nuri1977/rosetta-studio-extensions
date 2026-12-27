'use strict';
// End to end against recorded Mercury answers (tests/recorded/mercuryApi.js,
// sample data written by hand in the shape of the Mercury API v1, not captured
// from Mercury): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new pending
// transaction and an older one that failed, and an incremental sync that reads
// from 30 days before the last transaction.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMercuryApi, ORIGIN } = require('./recorded/mercuryApi');
const connector = require('../main');

const api = createMercuryApi();
const n1 = api.count();

runRecordedApiSuite({
  name: 'Mercury',
  type: 'source-mercury',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Mercury refused the API token \(Invalid API token\)/,
  streams: ['accounts', 'transactions', 'cards', 'recipients'],
  first: { accounts: 2, transactions: n1 + 1, cards: 1, recipients: 1 },
  // acc-1: the transactions from the day 30 days before its last one (31, at
  // one a day) and the new one; acc-2 has nothing that recent.
  second: { accounts: 2, transactions: 31 + 1, cards: 1, recipients: 1 },
  after: async ({ n, warehouse, requests }) => {
    const offsets = requests.filter((r) => r.path === '/api/v1/account/acc-1/transactions').map((r) => r.query.get('offset'));
    assert.deepEqual(offsets.slice(0, 2), ['0', '0']); // one 429, asked again
    assert.equal(await n('SELECT count(*) AS n FROM raw.transactions'), n1 + 2);
    assert.equal(await n("SELECT count(*) AS n FROM raw.transactions WHERE status = 'failed' AND reason_for_failure = 'Declined'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.transactions WHERE status = 'pending' AND account_id = 'acc-1'"), 1);
    const cols = (await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'accounts'")).map((x) => x.c);
    assert.ok(!cols.includes('account_number') && !cols.includes('routing_number'));
    const [c] = await warehouse("SELECT last_four_digits AS l, account_id AS a FROM raw.cards");
    assert.deepEqual({ ...c }, { l: '4242', a: 'acc-1' });
  },
});
