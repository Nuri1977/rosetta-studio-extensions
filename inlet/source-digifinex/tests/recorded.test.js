'use strict';
// End to end against a recorded DigiFinex API (tests/recorded/digifinexApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new trade and a second sync from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDigifinexApi, ORIGIN } = require('./recorded/digifinexApi');
const connector = require('../main');

const api = createDigifinexApi();

runRecordedApiSuite({
  name: 'DigiFinex',
  type: 'source-digifinex',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'BTC_USDT, eth_usdt' },
  streams: ['markets', 'spot_symbols', 'tickers', 'trades'],
  first: { markets: 2, spot_symbols: 1, tickers: 2, trades: 5 },
  second: { markets: 2, spot_symbols: 1, tickers: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT symbol, count(*)::INTEGER AS n, max(date)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ symbol: 'btc_usdt', n: 5, t: '2026-12-21 10:00:00+00' }, { symbol: 'eth_usdt', n: 1, t: '2026-12-20 11:00:00+00' }]);
  },
});
