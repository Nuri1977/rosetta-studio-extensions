'use strict';
// End to end against a recorded Scryfall API (tests/recorded/scryfallApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse (with a second page of cards), then a price change and a
// second sync that searches from the saved release day on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createScryfallApi, ORIGIN } = require('./recorded/scryfallApi');
const connector = require('../main');

const api = createScryfallApi();

runRecordedApiSuite({
  name: 'Scryfall',
  type: 'source-scryfall',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { query: 'set:tst', start_date: '2026-11-01' },
  streams: ['cards', 'sets', 'symbols', 'bulk_data'],
  first: { cards: 3, sets: 1, symbols: 1, bulk_data: 1 },
  second: { cards: 1, sets: 1, symbols: 1, bulk_data: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT collector_number, price_usd, released_at::VARCHAR AS d FROM raw.cards ORDER BY collector_number");
    assert.equal(rows.length, 3);
    assert.deepEqual(rows[2], { collector_number: '3', price_usd: 1.5, d: '2026-12-05' });
  },
});
