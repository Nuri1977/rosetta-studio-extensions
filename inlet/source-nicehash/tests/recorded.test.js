'use strict';
// End to end against a recorded NiceHash API (tests/recorded/nicehashApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNicehashApi, ORIGIN } = require('./recorded/nicehashApi');
const connector = require('../main');

const api = createNicehashApi();

runRecordedApiSuite({
  name: 'NiceHash',
  type: 'source-nicehash',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { markets: 'ltcbtc, ETHBTC' },
  streams: ['algorithms', 'paying', 'markets', 'trades'],
  first: { algorithms: 2, paying: 2, markets: 1, trades: 2 },
  second: { algorithms: 2, paying: 2, markets: 1, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, max(traded_at)::VARCHAR AS t FROM raw.trades");
    assert.deepEqual(rows[0], { n: 3, t: '2026-12-27 09:05:00+00' });
    const p = await warehouse("SELECT paying FROM raw.paying WHERE algorithm = 'KAWPOW'");
    assert.deepEqual(p, [{ paying: 0.82 }]);
  },
});
