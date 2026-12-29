'use strict';
// End to end against recorded Met Collection answers
// (tests/recorded/the-metApi.js, sample data written by hand in the shape of
// The Met Collection API documentation, not captured from the real service):
// check, discover, a first sync into a DuckDB warehouse (an ID list, then
// each object, one gone object skipped, one rate limit answer on the way),
// then two changed objects and a second, incremental sync from the last
// change day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMetApi, ORIGIN } = require('./recorded/the-metApi');
const connector = require('../main');

const DAY = 86400000;
const now = Date.parse(`${new Date().toISOString().slice(0, 10)}T12:00:00Z`);
const api = createMetApi(now);

runRecordedApiSuite({
  name: 'The Met Collection',
  type: 'source-the-met',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { department_ids: '11, 6', search_query: 'sunflowers', start_date: new Date(now - 30 * DAY).toISOString().slice(0, 10) },
  badConfig: { department_ids: 'paintings' },
  badMessage: /numbers/,
  streams: ['departments', 'objects', 'search_results'],
  first: { departments: 3, objects: 25, search_results: 3 },
  second: { departments: 3, objects: 4, search_results: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/objects') && r.query.get('departmentIds') === '11|6'), 'sends the departments');
    assert.equal(await n('SELECT count(*) AS n FROM raw.objects'), 25);
    const [o] = await warehouse('SELECT title, artist_display_name, object_begin_date, is_highlight, gallery_number FROM raw.objects WHERE object_id = 405');
    assert.deepEqual({ ...o }, { title: 'Sample work 405', artist_display_name: 'Sample Painter', object_begin_date: 1887n, is_highlight: true, gallery_number: '822' });
  },
});
