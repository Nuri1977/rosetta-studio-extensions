'use strict';
// End to end against a recorded HitBTC API (tests/recorded/hitbtcApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a new trade and a second sync that asks only from
// the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHitbtcApi, ORIGIN } = require('./recorded/hitbtcApi');
const connector = require('../main');

const api = createHitbtcApi();

runRecordedApiSuite({
  name: 'HitBTC',
  type: 'source-hitbtc',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'btcusdt', start_date: '2026-12-01' },
  streams: ['currencies', 'symbols', 'tickers', 'trades'],
  first: { currencies: 2, symbols: 1, tickers: 2, trades: 3 },
  second: { currencies: 2, symbols: 1, tickers: 2, trades: 2 },
  after: async ({ warehouse }) => {
    const c = await warehouse("SELECT currency, payout_enabled FROM raw.currencies ORDER BY currency");
    assert.deepEqual(c[1], { currency: 'USDT', payout_enabled: false });
    const rows = await warehouse('SELECT count(*)::INTEGER AS n, max(id)::INTEGER AS top FROM raw.trades');
    assert.deepEqual(rows[0], { n: 4, top: 3100004 });
  },
});
