'use strict';
// End to end against recorded WazirX answers (tests/recorded/wazirxApi.js,
// sample data written by hand in the shape of the WazirX public API
// documentation, not captured from the real service): check, discover, a
// first sync of the pairs, every ticker and the latest 1,000 trades of two
// pairs into a DuckDB warehouse, then 25 new trades a pair and a second sync
// that keeps only trades from the last saved time on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWazirxApi, ORIGIN } = require('./recorded/wazirxApi');
const connector = require('../main');

const api = createWazirxApi(Date.parse(`${new Date().toISOString().slice(0, 16)}:00Z`));

runRecordedApiSuite({
  name: 'WazirX',
  type: 'source-wazirx',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'BTC/INR, usdtinr' },
  badConfig: { symbols: 'nopeinr' },
  badMessage: /Invalid symbol/,
  streams: ['symbols', 'tickers', 'trades'],
  first: { symbols: 3, tickers: 3, trades: 2000 },
  second: { symbols: 3, tickers: 3, trades: 52 },
  after: async ({ warehouse }) => {
    const [c] = await warehouse("SELECT count(*)::INT AS n, count(DISTINCT id)::INT AS d FROM raw.trades WHERE symbol = 'btcinr'");
    assert.deepEqual({ ...c }, { n: 1025, d: 1025 });
    const [s] = await warehouse("SELECT base_asset, order_types->>'$[1]' AS t FROM raw.symbols WHERE symbol = 'ethusdt'");
    assert.deepEqual({ ...s }, { base_asset: 'eth', t: 'stop_limit' });
  },
});
