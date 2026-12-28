'use strict';
// End to end against a recorded BigONE API (tests/recorded/bigoneApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new trade and candle and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBigoneApi, ORIGIN } = require('./recorded/bigoneApi');
const connector = require('../main');

const api = createBigoneApi();

runRecordedApiSuite({
  name: 'BigONE',
  type: 'source-bigone',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'btc-usdt, eth-usdt', start_date: '2026-12-22' },
  streams: ['asset_pairs', 'tickers', 'trades', 'candles'],
  first: { asset_pairs: 2, tickers: 1, trades: 4, candles: 9 },
  second: { asset_pairs: 2, tickers: 1, trades: 2, candles: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT asset_pair_name, count(*)::INTEGER AS n, max(time)::VARCHAR AS t FROM raw.candles GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ asset_pair_name: 'BTC-USDT', n: 9, t: '2026-12-28 00:00:00+00' }, { asset_pair_name: 'ETH-USDT', n: 1, t: '2026-12-27 00:00:00+00' }]);
  },
});
