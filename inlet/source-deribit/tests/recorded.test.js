'use strict';
// End to end against recorded Deribit answers (tests/recorded/deribitApi.js,
// sample data written by hand in the shape of the Deribit public API
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then two new days and a second sync that starts a day before the
// saved candle. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDeribitApi, ORIGIN } = require('./recorded/deribitApi');
const connector = require('../main');

const api = createDeribitApi();

runRecordedApiSuite({
  name: 'Deribit',
  type: 'source-deribit',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { currencies: 'btc, ETH', kind: 'future', instruments: 'BTC-PERPETUAL', start_date: '2026-12-01' },
  badConfig: { currencies: 'NOPE' },
  badMessage: /Invalid params \(currency: wrong format\)/,
  streams: ['currencies', 'instruments', 'book_summaries', 'candles_daily'],
  first: { currencies: 2, instruments: 4, book_summaries: 4, candles_daily: 3 },
  second: { currencies: 2, instruments: 4, book_summaries: 4, candles_daily: 4 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/get_tradingview_chart_data') && r.query.get('start_timestamp') === String(Date.UTC(2026, 11, 21))), 'goes on a day before the saved candle');
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(time)::VARCHAR AS t, max(close) AS c FROM raw.candles_daily");
    assert.deepEqual({ ...h }, { n: 5, t: '2026-12-24 00:00:00+00', c: 95045 });
    const [i] = await warehouse("SELECT settlement_period, expiration_timestamp::VARCHAR AS e FROM raw.instruments WHERE instrument_name = 'ETH-27MAR27'");
    assert.deepEqual({ ...i }, { settlement_period: 'month', e: '2027-03-27 08:00:00+00' });
  },
});
