'use strict';
// End to end against a recorded National Bank of Ukraine API
// (tests/recorded/nbuApi.js, sample data written by hand in the shape of the
// documented API, not captured from the real service): check, discover, a
// first sync into a DuckDB warehouse, then a new day of rates and a second
// sync that asks only from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNbuApi, ORIGIN } = require('./recorded/nbuApi');
const connector = require('../main');

const api = createNbuApi();

runRecordedApiSuite({
  name: 'National Bank of Ukraine',
  type: 'source-nbu',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: '2026-12-01', currencies: 'usd, eur' },
  streams: ['exchange_rates', 'exchange_rate_history'],
  first: { exchange_rates: 3, exchange_rate_history: 4 },
  second: { exchange_rates: 2, exchange_rate_history: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT exchange_date::VARCHAR AS d, cc, rate_per_unit FROM raw.exchange_rate_history ORDER BY d, cc");
    assert.equal(rows.length, 6);
    assert.deepEqual(rows.at(-1), { d: '2026-12-22', cc: 'USD', rate_per_unit: 42 });
    assert.ok(!rows.some((r) => r.cc === 'JPY'));
  },
});
