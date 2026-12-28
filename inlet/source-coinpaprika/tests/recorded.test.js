'use strict';
// End to end against recorded CoinPaprika answers
// (tests/recorded/coinpaprikaApi.js, sample data written by hand in the shape
// of the CoinPaprika API v1 documentation, not captured from the real
// service): check, discover, a first sync of coins, tickers, the global market
// and 30 days of candles for two coins into a DuckDB warehouse, then a new day
// and a second sync that reads the last days again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoinPaprikaApi, ORIGIN, DAY } = require('./recorded/coinpaprikaApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createCoinPaprikaApi(today);
const start = new Date(today - 30 * DAY).toISOString().slice(0, 10);

runRecordedApiSuite({
  name: 'CoinPaprika',
  type: 'source-coinpaprika',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { coin_ids: 'BTC-bitcoin, sam-sample-coin', start_date: start, lookback_days: 2 },
  badConfig: { coin_ids: 'Bitcoin!' },
  badMessage: /CoinPaprika coin ids/,
  streams: ['coins', 'tickers', 'global_market', 'coin_ohlcv_daily'],
  first: { coins: 4, tickers: 4, global_market: 1, coin_ohlcv_daily: 60 },
  second: { coins: 4, tickers: 4, global_market: 1, coin_ohlcv_daily: 8 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/coins/sam-sample-coin/ohlcv/historical' && r.query.get('start') === start && r.query.get('interval') === '1d'), 'asks for daily candles from the start date');
    assert.equal(await n('SELECT count(*) AS n FROM raw.coin_ohlcv_daily'), 62);
    assert.equal(await n("SELECT count(*) AS n FROM raw.coin_ohlcv_daily WHERE coin_id = 'btc-bitcoin'"), 31);
    const [t] = await warehouse("SELECT symbol, price_usd, market_cap_usd FROM raw.tickers WHERE id = 'eth-ethereum'");
    assert.deepEqual({ ...t }, { symbol: 'ETH', price_usd: 200, market_cap_usd: 180000 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.global_market'), 1);
  },
});
