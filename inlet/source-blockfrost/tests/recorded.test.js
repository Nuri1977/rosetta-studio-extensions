'use strict';
// End to end against recorded Blockfrost answers (tests/recorded/blockfrostApi.js,
// sample data written by hand in the shape of the Blockfrost API documentation,
// not captured from the real API): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer and two pages of
// epochs on the way), then a new epoch and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBlockfrostApi, ORIGIN, ADDR } = require('./recorded/blockfrostApi');
const connector = require('../main');

const api = createBlockfrostApi();

runRecordedApiSuite({
  name: 'Blockfrost',
  type: 'source-blockfrost',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { project_id: ' preprodKey ', network: 'preprod', addresses: ` ${ADDR} ` },
  badConfig: { project_id: 'wrong', network: 'preprod' },
  badMessage: /Blockfrost refused the project ID/,
  streams: ['network', 'epochs', 'pools', 'addresses'],
  first: { network: 1, epochs: 104, pools: 2, addresses: 1 },
  second: { network: 1, epochs: 105, pools: 2, addresses: 1 },
  after: async ({ warehouse }) => {
    const [n] = await warehouse('SELECT network, supply_max FROM raw.network');
    assert.deepEqual({ ...n }, { network: 'preprod', supply_max: '45000000000000000' });
    const [p] = await warehouse("SELECT ticker, blocks_minted::INT AS b FROM raw.pools WHERE hex LIKE '2f35%'");
    assert.deepEqual({ ...p }, { ticker: 'NUTZ', b: 212 });
    const [a] = await warehouse('SELECT lovelace, json_array_length(amount)::INT AS n FROM raw.addresses');
    assert.deepEqual({ ...a }, { lovelace: '42000001', n: 2 });
  },
});
