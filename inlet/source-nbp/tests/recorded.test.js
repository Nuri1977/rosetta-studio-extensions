'use strict';
// End to end against a recorded Narodowy Bank Polski API
// (tests/recorded/nbpApi.js, sample data written by hand in the shape of the
// documented API, not captured from the real service): check, discover, a
// first sync into a DuckDB warehouse, then a new day of rates and a second
// sync that asks only from the saved day (and a range with no data, answered
// 404, read as empty).
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNbpApi, ORIGIN } = require('./recorded/nbpApi');
const connector = require('../main');

const api = createNbpApi();

runRecordedApiSuite({
  name: 'Narodowy Bank Polski',
  type: 'source-nbp',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: '2026-12-01' },
  streams: ['exchange_rates', 'bid_ask_rates', 'gold_prices'],
  first: { exchange_rates: 5, bid_ask_rates: 1, gold_prices: 2 },
  second: { exchange_rates: 4, bid_ask_rates: 1, gold_prices: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT effective_date::VARCHAR AS d, mid, table_number FROM raw.exchange_rates WHERE code = 'EUR' ORDER BY d");
    assert.deepEqual(rows.at(-1), { d: '2026-12-23', mid: 4.1555, table_number: '247/A/NBP/2026' });
    assert.equal(rows.length, 3);
  },
});
