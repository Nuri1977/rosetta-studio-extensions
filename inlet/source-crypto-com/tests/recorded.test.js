'use strict';
// End to end against recorded Crypto.com Exchange answers
// (tests/recorded/crypto-comApi.js, sample data written by hand in the shape
// of the Exchange API v1 documentation, not captured from the real service):
// check, discover, a first sync of the instrument list, two tickers and 400
// daily candles a pair read in windows of 300 into a DuckDB warehouse, then
// two new days and a second sync that starts at the last saved candle.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCryptoComApi, ORIGIN } = require('./recorded/crypto-comApi');
const connector = require('../main');

const D = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - 2 * D;
const api = createCryptoComApi(today);

runRecordedApiSuite({
  name: 'Crypto.com Exchange',
  type: 'source-crypto-com',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { instruments: 'btc_usd, ETH/USD', start_date: new Date(today - 399 * D).toISOString().slice(0, 10) },
  badConfig: { instruments: 'NOPE_USD' },
  badMessage: /Invalid instrument_name/,
  streams: ['instruments', 'tickers', 'candles'],
  first: { instruments: 3, tickers: 2, candles: 2 * 400 },
  second: { instruments: 3, tickers: 2, candles: 2 * 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path.endsWith('get-candlestick') && r.query.get('instrument_name') === 'BTC_USD').length >= 2, 'reads candles in windows');
    const [c] = await warehouse("SELECT count(*)::INT AS n FROM raw.candles WHERE instrument_name = 'BTC_USD'");
    assert.equal(c.n, 402);
    const [i] = await warehouse("SELECT inst_type, underlying_symbol, max_leverage FROM raw.instruments WHERE symbol = 'BTCUSD-PERP'");
    assert.deepEqual({ ...i }, { inst_type: 'PERPETUAL_SWAP', underlying_symbol: 'BTCUSD-INDEX', max_leverage: 100 });
    const [t] = await warehouse("SELECT last_price, best_ask FROM raw.tickers WHERE instrument_name = 'ETH_USD'");
    assert.deepEqual({ ...t }, { last_price: 3400, best_ask: 3401 });
  },
});
