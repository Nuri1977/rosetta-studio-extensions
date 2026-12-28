'use strict';
// End to end against a recorded Bank of Canada Valet API
// (tests/recorded/bankOfCanadaApi.js, sample data written by hand in the shape
// of the documented API, not captured from the real service): check,
// discover, a first sync into a DuckDB warehouse, then a new day of rates and
// a second sync that asks only from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBankOfCanadaApi, ORIGIN } = require('./recorded/bankOfCanadaApi');
const connector = require('../main');

const api = createBankOfCanadaApi();

runRecordedApiSuite({
  name: 'Bank of Canada Valet',
  type: 'source-bank-of-canada',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { series: 'fxusdcad, FXEURCAD', start_date: '2026-12-01' },
  streams: ['observations', 'series', 'groups'],
  first: { observations: 4, series: 3, groups: 1 },
  second: { observations: 4, series: 3, groups: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT date::VARCHAR AS d, value, label FROM raw.observations WHERE series = 'FXUSDCAD' ORDER BY d");
    assert.deepEqual(rows.at(-1), { d: '2026-12-23', value: 1.3755, label: 'USD/CAD' });
    assert.equal(rows.length, 3);
  },
});
