'use strict';
// End to end against a recorded GDELT DOC 2.0 API (tests/recorded/gdeltApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse that reads window by window from the start day, then a new
// article and a new point and a second sync from the saved times; and a
// search GDELT cannot run, which stops with GDELT's text.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGdeltApi, ORIGIN } = require('./recorded/gdeltApi');
const connector = require('../main');

const api = createGdeltApi();

runRecordedApiSuite({
  name: 'GDELT DOC API',
  type: 'source-gdelt',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { query: '"sample story"', start_date: '2026-12-26', window_hours: 12 },
  streams: ['articles', 'volume_timeline', 'tone_timeline'],
  first: { articles: 3, volume_timeline: 2, tone_timeline: 2 },
  second: { articles: 2, volume_timeline: 2, tone_timeline: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT title, seen_at::VARCHAR AS s FROM raw.articles ORDER BY s');
    assert.equal(rows.length, 4);
    assert.deepEqual({ ...rows[3] }, { title: 'Sample story 4', s: '2026-12-27 03:15:00+00' });
    const [v] = await warehouse("SELECT value FROM raw.volume_timeline WHERE date = '2026-12-27T00:00:00Z'");
    assert.equal(v.value, 0.0188);
  },
});
