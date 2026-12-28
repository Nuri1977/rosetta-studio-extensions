'use strict';
// End to end against a recorded Statistics Denmark StatBank API
// (tests/recorded/statbankDkApi.js, sample data written by hand in the shape
// of the documented API, not captured from the real service): check,
// discover, a first sync into a DuckDB warehouse, then a table updated and a
// second sync that keeps only tables updated since and reads the figures again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStatbankDkApi, ORIGIN } = require('./recorded/statbankDkApi');
const connector = require('../main');

const api = createStatbankDkApi();

runRecordedApiSuite({
  name: 'Statistics Denmark',
  type: 'source-statbank-dk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { tables: 'folk1a' },
  streams: ['subjects', 'tables', 'figures'],
  first: { subjects: 2, tables: 2, figures: 4 },
  second: { subjects: 2, tables: 2, figures: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT key, time, value, value_text, dimensions FROM raw.figures WHERE key = '101|TOT|2026K4'");
    assert.equal(rows[0].value, 668210);
    assert.equal(rows[0].time, '2026K4');
    assert.deepEqual(JSON.parse(rows[0].dimensions), { OMRÅDE: '101', KØN: 'TOT' });
  },
});
