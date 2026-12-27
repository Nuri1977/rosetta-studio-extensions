'use strict';
// End to end against recorded Frigate answers (tests/recorded/frigateApi.js,
// sample data written by hand in the shape of Frigate's API documentation, not
// captured from a real NVR): check, discover, a first sync of every stream into
// a DuckDB warehouse (with one busy answer on the way), then a new event and
// review item and a second, incremental sync that reads back one day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFrigateApi, ORIGIN } = require('./recorded/frigateApi');
const connector = require('../main');

const api = createFrigateApi();

runRecordedApiSuite({
  name: 'Frigate',
  type: 'source-frigate',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, start_date: '2026-12-15' },
  badConfig: { url: `${ORIGIN}/nothing` },
  badMessage: /No Frigate API at that address/,
  streams: ['cameras', 'events', 'review_items', 'exports'],
  first: { cameras: 2, events: 2, review_items: 1, exports: 1 },
  // The incremental read starts a day before the last event it saw.
  second: { cameras: 2, events: 3, review_items: 2, exports: 1 },
  after: async ({ warehouse }) => {
    const [c] = await warehouse("SELECT enabled, detect->>'$.fps' AS fps FROM raw.cameras WHERE name = 'back'");
    assert.deepEqual(c, { enabled: false, fps: '5' });
    const [e] = await warehouse("SELECT label, top_score, strftime(end_time, '%Y-%m-%dT%H:%M:%S') AS t FROM raw.events WHERE id = '1766224800.1-aa'");
    assert.deepEqual(e, { label: 'person', top_score: 0.86, t: '2026-12-20T10:00:45' });
  },
});
