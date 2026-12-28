'use strict';
// End to end against a recorded Statistics Canada Web Data Service
// (tests/recorded/statcanApi.js, sample data written by hand in the shape of
// the documented API, not captured from the real service): check, discover, a
// first sync into a DuckDB warehouse, then a new and a revised data point and
// a second sync that asks only for points released since the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStatcanApi, ORIGIN } = require('./recorded/statcanApi');
const connector = require('../main');

const api = createStatcanApi();

runRecordedApiSuite({
  name: 'Statistics Canada',
  type: 'source-statcan',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { vector_ids: 'v41690973, 2062811, v999', start_date: '2026-10-01' },
  streams: ['vector_data', 'changed_tables', 'tables'],
  first: { vector_data: 3, changed_tables: 3, tables: 2 },
  second: { vector_data: 3, changed_tables: 2, tables: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT ref_per::VARCHAR AS p, value, release_time::VARCHAR AS r FROM raw.vector_data WHERE vector_id = 41690973 ORDER BY r, p');
    assert.deepEqual(rows.at(-1), { p: '2026-11-01', value: 164.4, r: '2026-12-16 08:30:00+00' });
    const [t] = await warehouse('SELECT title_en, start_date::VARCHAR AS s FROM raw.tables WHERE product_id = 14100287 LIMIT 1');
    assert.deepEqual({ ...t }, { title_en: 'Labour force characteristics', s: '1976-01-01' });
  },
});
