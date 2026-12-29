'use strict';
// End to end against a recorded CoinW API (tests/recorded/coinwApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new trade and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinwApi, ORIGIN } = require('./recorded/coinwApi');
const connector = require('../main');

const api = createCoinwApi();

runRecordedApiSuite({
  name: 'CoinW',
  type: 'source-coinw',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btc_usdt, ETH_USDT' },
  streams: ['symbols', 'currencies', 'tickers', 'trades'],
  first: { symbols: 2, currencies: 2, tickers: 1, trades: 3 },
  second: { symbols: 2, currencies: 2, tickers: 1, trades: 2 },
  after: async ({ warehouse }) => {
    const c = await warehouse("SELECT currency, deposit, withdraw, withdraw_fee FROM raw.currencies ORDER BY 1");
    assert.deepEqual(c, [{ currency: 'BTC', deposit: true, withdraw: true, withdraw_fee: 0.0005 }, { currency: 'USDT', deposit: true, withdraw: false, withdraw_fee: 1 }]);
    const t = await warehouse("SELECT symbol, count(*)::INTEGER AS n, max(traded_at)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(t, [{ symbol: 'BTC_USDT', n: 3, t: '2026-12-27 09:05:00+00' }, { symbol: 'ETH_USDT', n: 1, t: '2026-12-27 08:59:00+00' }]);
    const k = await warehouse("SELECT symbol, last, is_frozen FROM raw.tickers");
    assert.deepEqual(k, [{ symbol: 'BTC_USDT', last: 95010, is_frozen: false }]);
  },
});
