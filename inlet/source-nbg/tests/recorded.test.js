'use strict';
// End to end against a recorded National Bank of Georgia API
// (tests/recorded/nbgApi.js, sample data written by hand in the shape of the
// documented API, not captured from the real service): check, discover, a
// first sync into a DuckDB warehouse, then a new day of rates and a second
// sync that asks only from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNbgApi, ORIGIN } = require('./recorded/nbgApi');
const connector = require('../main');

const api = createNbgApi();

runRecordedApiSuite({
  name: 'National Bank of Georgia',
  type: 'source-nbg',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: '2026-12-01', currencies: 'usd, eur' },
  streams: ['currencies', 'exchange_rates'],
  first: { currencies: 2, exchange_rates: 4 },
  second: { currencies: 2, exchange_rates: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT valid_from_date::VARCHAR AS d, code, rate FROM raw.exchange_rates ORDER BY d, code");
    assert.deepEqual(rows.at(-1), { d: '2026-12-22', code: 'USD', rate: 2.715 });
    assert.ok(!rows.some((r) => r.code === 'JPY'));
  },
});
