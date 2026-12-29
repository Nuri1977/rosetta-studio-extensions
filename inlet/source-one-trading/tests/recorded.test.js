'use strict';
// End to end against a recorded One Trading API (tests/recorded/oneTradingApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real service): check, discover, a first sync into a DuckDB
// warehouse, then a changed candle and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOneTradingApi, ORIGIN } = require('./recorded/oneTradingApi');
const connector = require('../main');

const api = createOneTradingApi();

runRecordedApiSuite({
  name: 'One Trading',
  type: 'source-one-trading',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { instruments: 'btc_eur, ETH_EUR', start_date: '2026-12-20' },
  streams: ['currencies', 'instruments', 'market_ticker', 'candles_daily'],
  first: { currencies: 3, instruments: 2, market_ticker: 1, candles_daily: 3 },
  second: { currencies: 3, instruments: 2, market_ticker: 1, candles_daily: 3 },
  after: async ({ warehouse }) => {
    const i = await warehouse("SELECT instrument_code, base, min_size, state FROM raw.instruments ORDER BY 1");
    assert.deepEqual(i, [{ instrument_code: 'BTC_EUR', base: 'BTC', min_size: 10, state: 'ACTIVE' }, { instrument_code: 'ETH_EUR', base: 'ETH', min_size: 10, state: 'SUSPENDED' }]);
    const t = await warehouse("SELECT is_frozen, last_price FROM raw.market_ticker");
    assert.deepEqual(t, [{ is_frozen: false, last_price: 90200.5 }]);
    const c = await warehouse("SELECT close FROM raw.candles_daily WHERE instrument_code = 'BTC_EUR' AND time::DATE = '2026-12-27'");
    assert.deepEqual(c, [{ close: 90500 }]);
  },
});
