'use strict';
// End to end against recorded Blockchair answers (tests/recorded/blockchairApi.js,
// sample data written by hand in the shape of the Blockchair API
// documentation, not captured from the real service): check, discover, a
// first sync of stats and a day of blocks of two chains (several pages a
// chain) into a DuckDB warehouse, then an hour of new blocks and a second
// sync that reads from an hour before the last saved block.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBlockchairApi, ORIGIN } = require('./recorded/blockchairApi');
const connector = require('../main');

const day = Math.floor(Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) / 1000) - 86400;
const api = createBlockchairApi(day + 86400 - 1);

runRecordedApiSuite({
  name: 'Blockchair',
  type: 'source-blockchair',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { chains: 'Bitcoin, litecoin', start_date: new Date(day * 1000).toISOString().slice(0, 10), api_key: 'good' },
  badConfig: { chains: 'nochain' },
  badMessage: /no chain nochain: Unknown chain/,
  streams: ['stats', 'blocks'],
  first: { stats: 2, blocks: 144 + 576 },
  second: { stats: 2, blocks: 61 }, // an hour back from each chain's last block, and the new hour
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/litecoin/blocks').length >= 6, 'reads blocks in pages of 100');
    assert.ok(requests.filter((r) => r.path.endsWith('/blocks')).every((r) => r.query.get('key') === 'good'), 'sends the key');
    const [b] = await warehouse("SELECT count(*)::INT AS n, count(DISTINCT guessed_miner)::INT AS m FROM raw.blocks WHERE chain = 'bitcoin'");
    assert.deepEqual({ ...b }, { n: 150, m: 2 });
    const [s] = await warehouse("SELECT hashrate_24h, market_dominance_percentage FROM raw.stats WHERE chain = 'litecoin'");
    assert.deepEqual({ ...s }, { hashrate_24h: '800000000000000000000', market_dominance_percentage: 57.1 });
  },
});
