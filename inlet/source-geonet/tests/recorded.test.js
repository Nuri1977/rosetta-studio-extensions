'use strict';
// End to end against a recorded GeoNet API (tests/recorded/geonetApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a DuckDB
// warehouse, then a new quake and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGeonetApi, ORIGIN } = require('./recorded/geonetApi');
const connector = require('../main');

const api = createGeonetApi();

runRecordedApiSuite({
  name: 'GeoNet',
  type: 'source-geonet',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { mmi: -1 },
  streams: ['quakes', 'volcano_alert_levels', 'felt_reports', 'news'],
  first: { quakes: 2, volcano_alert_levels: 2, felt_reports: 1, news: 1 },
  second: { quakes: 3, volcano_alert_levels: 2, felt_reports: 1, news: 1 },
  after: async ({ warehouse }) => {
    const q = await warehouse("SELECT magnitude, latitude, time::VARCHAR AS t FROM raw.quakes WHERE public_id = '2026p981234'");
    assert.deepEqual(q[0], { magnitude: 3.1, latitude: -38.72, t: '2026-12-27 08:12:45.123+00' });
    const v = await warehouse("SELECT volcano_title, level::INTEGER AS level, acc FROM raw.volcano_alert_levels WHERE volcano_id = 'whiteisland'");
    assert.deepEqual(v[0], { volcano_title: 'Whakaari/White Island', level: 2, acc: 'Yellow' });
  },
});
