'use strict';
// End to end against a recorded HTX (Huobi) market API
// (tests/recorded/htxApi.js, sample data written by hand in the shape of the
// documented API, not captured from the real service): check, discover, a
// first sync into a DuckDB warehouse, then a new candle and a second sync that
// keeps only candles from the saved one on; and a pair HTX does not know,
// which stops the sync with HTX's reason. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHtxApi, ORIGIN } = require('./recorded/htxApi');
const connector = require('../main');

const api = createHtxApi();

runRecordedApiSuite({
  name: 'HTX (Huobi)',
  type: 'source-htx',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'BTCUSDT, ethusdt', period: '60min' },
  streams: ['symbols', 'currencies', 'tickers', 'candles'],
  first: { symbols: 2, currencies: 1, tickers: 2, candles: 3 },
  second: { symbols: 2, currencies: 1, tickers: 2, candles: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT open_time::VARCHAR AS t, close FROM raw.candles WHERE symbol = 'btcusdt' ORDER BY t");
    assert.deepEqual(rows.map((r) => ({ ...r })), [{ t: '2026-12-27 10:00:00+00', close: 97010 }, { t: '2026-12-27 11:00:00+00', close: 97150 }, { t: '2026-12-27 12:00:00+00', close: 97200 }]);
    const [t] = await warehouse("SELECT read_at::VARCHAR AS r, base_currency FROM raw.tickers JOIN raw.symbols USING (symbol) WHERE symbol = 'ethusdt' LIMIT 1");
    assert.deepEqual({ ...t }, { r: '2026-12-27 12:00:00.123+00', base_currency: 'eth' });
  },
});
