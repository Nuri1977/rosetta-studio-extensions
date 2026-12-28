'use strict';
// End to end against recorded Banco Central do Brasil APIs
// (tests/recorded/bancoCentralApi.js, sample data written by hand in the shape
// of the documented APIs, not captured from the real service): check,
// discover, a first sync into a DuckDB warehouse, then a new series value and
// a new PTAX quote and a second sync that asks only from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBancoCentralApi, ORIGIN, OLINDA } = require('./recorded/bancoCentralDoBrasilApi');
const connector = require('../main');

const api = createBancoCentralApi();

runRecordedApiSuite({
  name: 'Banco Central do Brasil',
  type: 'source-banco-central-do-brasil',
  connector,
  api: { origins: { [ORIGIN]: api.sgsHandler, [OLINDA]: api.olindaHandler }, advance: api.advance },
  config: { series_codes: '432, 433', currencies: 'usd,EUR', start_date: '2026-11-01' },
  streams: ['series_values', 'exchange_rates', 'currencies'],
  first: { series_values: 3, exchange_rates: 3, currencies: 2 },
  second: { series_values: 2, exchange_rates: 4, currencies: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT date::VARCHAR AS d, value FROM raw.series_values WHERE series_code = 432 ORDER BY d');
    assert.deepEqual(rows.map((r) => r.d), ['2026-12-10', '2026-12-11', '2026-12-12']);
    const [q] = await warehouse("SELECT quoted_at::VARCHAR AS t, sell_rate FROM raw.exchange_rates WHERE currency = 'USD' ORDER BY t DESC LIMIT 1");
    assert.deepEqual({ ...q }, { t: '2026-12-22 16:06:02.41+00', sell_rate: 5.3994 });
  },
});
