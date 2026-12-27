'use strict';
// End to end against recorded Qonto answers (tests/recorded/qontoApi.js,
// sample data written by hand in the shape of Qonto's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and an edited transaction and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createQontoApi, ORIGIN } = require('./recorded/qontoApi');
const connector = require('../main');

const api = createQontoApi();

runRecordedApiSuite({
  name: 'Qonto',
  type: 'source-qonto',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { login: ` ${api.login} `, secret_key: ` ${api.secret} ` },
  badConfig: { login: api.login, secret_key: 'wrong' },
  badMessage: /Qonto refused the login and secret key for acme-sas-1234 \(Invalid credentials\)/,
  streams: ['bank_accounts', 'transactions', 'memberships', 'labels'],
  first: { bank_accounts: 2, transactions: 260, memberships: 2, labels: 2 },
  second: { bank_accounts: 2, transactions: 3, memberships: 2, labels: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/transactions' && r.query.get('bank_account_id') === 'ba-main' && r.query.get('page') === '3'), 'pages through each account');
    assert.ok(requests.some((r) => r.path === '/v2/transactions' && r.query.get('updated_at_from') === '2026-01-11T19:00:00.000Z'), 'the second sync reads from the saved cursor');
    const [t] = await warehouse("SELECT note AS t, amount_cents::INT AS c, bank_account_id AS a FROM raw.transactions WHERE id = 'tx-7'");
    assert.deepEqual({ ...t }, { t: 'Lunch with client', c: 1259, a: 'ba-main' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.transactions'), 261);
    assert.equal(await n("SELECT count(*) AS n FROM raw.transactions WHERE bank_account_id = 'ba-tax'"), 53);
  },
});
