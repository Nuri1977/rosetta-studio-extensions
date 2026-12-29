'use strict';
// End to end against a recorded Blockstream Esplora API (tests/recorded/blockstreamEsploraApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse (pages of blocks and of transactions),
// then a new block and transaction and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBlockstreamEsploraApi, ORIGIN, ADDR } = require('./recorded/blockstreamEsploraApi');
const connector = require('../main');

const api = createBlockstreamEsploraApi();

runRecordedApiSuite({
  name: 'Blockstream Esplora',
  type: 'source-blockstream-esplora',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { addresses: ADDR, start_date: '2026-12-20' },
  streams: ['blocks', 'addresses', 'address_transactions'],
  first: { blocks: 25, addresses: 1, address_transactions: 30 },
  second: { blocks: 2, addresses: 1, address_transactions: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, max(height)::INTEGER AS h FROM raw.blocks");
    assert.deepEqual(rows, [{ n: 26, h: 900025 }]);
    const tx = await warehouse("SELECT count(*)::INTEGER AS n, max(block_time)::VARCHAR AS t FROM raw.address_transactions");
    assert.deepEqual(tx, [{ n: 31, t: '2026-12-21 16:00:00+00' }]);
  },
});
