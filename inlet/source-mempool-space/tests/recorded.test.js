'use strict';
// End to end against recorded mempool.space answers (tests/recorded/mempoolApi.js,
// sample data written by hand in the shape of the mempool.space REST API
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), paging back 15 blocks at a time to the start date, then ten new
// blocks and a second sync that goes back an hour before the saved block.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMempoolApi, ORIGIN } = require('./recorded/mempoolApi');
const connector = require('../main');

const api = createMempoolApi();

runRecordedApiSuite({
  name: 'Mempool.space',
  type: 'source-mempool-space',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { network: 'mainnet', start_date: '2026-12-27', pool_period: '1w' },
  badConfig: { pool_period: '2h' },
  badMessage: /pool_period must be one of/,
  streams: ['blocks', 'mining_pools', 'recommended_fees', 'difficulty_adjustment'],
  first: { blocks: 31, mining_pools: 2, recommended_fees: 1, difficulty_adjustment: 1 },
  second: { blocks: 17, mining_pools: 2, recommended_fees: 1, difficulty_adjustment: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/blocks/900025'), 'pages back from the last block of a page');
    const [h] = await warehouse('SELECT count(*)::INT AS n, min(height)::INT AS lo, max(height)::INT AS hi, max(timestamp)::VARCHAR AS t FROM raw.blocks');
    assert.deepEqual({ ...h }, { n: 41, lo: 900000, hi: 900040, t: '2026-12-27 06:40:00+00' });
    const [b] = await warehouse('SELECT pool_slug, total_fees, fee_range FROM raw.blocks WHERE height = 900001');
    assert.equal(b.pool_slug, 'foundryusa');
    assert.equal(b.total_fees, 2500000n);
  },
});
