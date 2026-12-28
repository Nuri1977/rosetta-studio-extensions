'use strict';
// End to end against a recorded BlockCypher API (tests/recorded/blockCypherApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real API): check with a refused token, discover, a first sync of two
// addresses into a DuckDB warehouse (paging back with before), then new
// transactions and a second sync that asks only for blocks after the saved one.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBlockCypherApi, ORIGIN, A, B } = require('./recorded/blockCypherApi');
const connector = require('../main');

const api = createBlockCypherApi();

runRecordedApiSuite({
  name: 'BlockCypher',
  type: 'source-blockcypher',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { network: 'btc/main', addresses: `${A}, ${B}` },
  badConfig: { network: 'btc/main', addresses: A, token: 'wrong' },
  badMessage: /BlockCypher refused the token: Token demo not found/,
  streams: ['address_transactions', 'addresses', 'chain'],
  first: { address_transactions: 4, addresses: 2, chain: 1 },
  second: { address_transactions: 2, addresses: 2, chain: 1 },
  after: async ({ warehouse }) => {
    const [t] = await warehouse(`SELECT value, tx_input_n, block_height FROM raw.address_transactions WHERE address = '${B}' ORDER BY block_height DESC LIMIT 1`);
    assert.deepEqual({ ...t, tx_input_n: Number(t.tx_input_n), block_height: Number(t.block_height) }, { value: 1000, tx_input_n: 0, block_height: 900008 });
    const [c] = await warehouse('SELECT max(height)::INT AS h FROM raw.chain');
    assert.equal(c.h, 900010);
  },
});
