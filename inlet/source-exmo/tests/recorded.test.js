'use strict';
// End to end against a recorded EXMO API (tests/recorded/exmoApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new trade and day and a second sync from the saved times.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createExmoApi, ORIGIN } = require('./recorded/exmoApi');
const connector = require('../main');

const api = createExmoApi();

runRecordedApiSuite({
  name: 'EXMO',
  type: 'source-exmo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { pairs: 'btc_usd, eth_usd', start_date: '2026-12-01' },
  streams: ['currencies', 'pair_settings', 'tickers', 'trades', 'candles'],
  first: { currencies: 4, pair_settings: 1, tickers: 2, trades: 2, candles: 4 },
  second: { currencies: 4, pair_settings: 1, tickers: 2, trades: 2, candles: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT pair, max(time)::VARCHAR AS t, count(*)::INTEGER AS n FROM raw.candles GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ pair: 'BTC_USD', t: '2026-12-22 00:00:00+00', n: 3 }, { pair: 'ETH_USD', t: '2026-12-22 00:00:00+00', n: 3 }]);
    const t = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.trades');
    assert.equal(t[0].n, 3);
  },
});
