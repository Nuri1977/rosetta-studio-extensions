'use strict';
// End to end against recorded Etherscan answers
// (tests/recorded/etherscanApi.js, sample data written by hand in the shape of
// Etherscan's API V2 documentation, not captured from the real service):
// check, discover, a first sync of every stream into a DuckDB warehouse (paced
// under Etherscan's 5 calls a second), then a new transaction, a token
// transfer and a new balance, and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEtherscanApi, ORIGIN } = require('./recorded/etherscanApi');
const connector = require('../main');

const api = createEtherscanApi();

runRecordedApiSuite({
  name: 'Etherscan',
  type: 'source-etherscan',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, address: ` ${api.addresses[0].toUpperCase().replace('0X', '0x')} ` },
  badConfig: { api_key: 'wrong', address: api.addresses[0] },
  badMessage: /Etherscan refused the request \(Invalid API Key/,
  streams: ['transactions', 'internal_transactions', 'token_transfers', 'balances'],
  first: { transactions: 1250, internal_transactions: 12, token_transfers: 0, balances: 1 },
  second: { transactions: 2, internal_transactions: 1, token_transfers: 1, balances: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('action') === 'txlist' && r.query.get('startblock') === '19010000'), 'pages by block');
    assert.equal(await n('SELECT count(*) AS n FROM raw.transactions'), 1251);
    const [b] = await warehouse(`SELECT balance_wei FROM raw.balances WHERE account = '${api.addresses[0]}'`);
    assert.equal(b.balance_wei, '1234500000000000000001');
    const [t] = await warehouse(`SELECT token_symbol, token_decimal, time_stamp IS NOT NULL AS ts FROM raw.token_transfers WHERE block_number = 19100002`);
    assert.deepEqual({ ...t }, { token_symbol: 'USDT', token_decimal: 6n, ts: true });
  },
});
