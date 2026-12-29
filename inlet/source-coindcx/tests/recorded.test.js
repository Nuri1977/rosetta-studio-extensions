'use strict';
// End to end against recorded CoinDCX answers (tests/recorded/coindcxApi.js,
// sample data written by hand in the shape of the CoinDCX public API
// documentation, not captured from the real service): check, discover, a
// first sync of the markets, every ticker and the latest 500 trades of two
// pairs into a DuckDB warehouse, then 30 new trades a pair and a second sync
// that keeps only trades from the last saved time on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoindcxApi } = require('./recorded/coindcxApi');
const connector = require('../main');

const api = createCoindcxApi(Date.parse(`${new Date().toISOString().slice(0, 16)}:00Z`));

runRecordedApiSuite({
  name: 'CoinDCX',
  type: 'source-coindcx',
  connector,
  api: { origins: api.origins, advance: api.advance },
  config: { pairs: 'b-btc_usdt, I-BTC_INR' },
  badConfig: { pairs: 'B-NOPE_USDT' },
  badMessage: /Invalid pair/,
  streams: ['markets', 'tickers', 'trades'],
  first: { markets: 3, tickers: 3, trades: 1000 },
  second: { markets: 3, tickers: 3, trades: 62 },
  after: async ({ warehouse }) => {
    const [c] = await warehouse("SELECT count(*)::INT AS n, max(time) = (SELECT max(time) FROM raw.trades) AS newest FROM raw.trades WHERE pair = 'I-BTC_INR'");
    assert.deepEqual({ ...c }, { n: 530, newest: true });
    const [m] = await warehouse("SELECT pair, order_types->>'$[0]' AS t FROM raw.markets WHERE coindcx_name = 'ETHUSDT'");
    assert.deepEqual({ ...m }, { pair: 'B-ETH_USDT', t: 'market_order' });
  },
});
