'use strict';
// End to end against a recorded Czech National Bank API
// (tests/recorded/cnbApi.js, sample data written by hand in the shape of the
// documented API, not captured from the real service): check, discover, a
// first sync into a DuckDB warehouse, then a new day of rates and a second
// sync that keeps only rates from the saved day on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCnbApi, ORIGIN } = require('./recorded/cnbApi');
const connector = require('../main');

const api = createCnbApi();

runRecordedApiSuite({
  name: 'Czech National Bank',
  type: 'source-cnb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: '2026-11-01' },
  streams: ['exchange_rates', 'other_rates'],
  first: { exchange_rates: 4, other_rates: 2 },
  second: { exchange_rates: 4, other_rates: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT valid_for::VARCHAR AS d, rate, amount FROM raw.exchange_rates WHERE currency_code = 'EUR' ORDER BY d");
    assert.deepEqual(rows.at(-1), { d: '2026-12-23', rate: 24.25, amount: 1n });
    assert.equal(rows.length, 3);
  },
});
