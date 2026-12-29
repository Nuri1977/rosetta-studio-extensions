'use strict';
// End to end against a recorded USGS Water Data OGC API
// (tests/recorded/usgsWaterApi.js, sample data written by hand in the shape of
// the documented API, not captured from the real service): check, discover, a
// first sync into a DuckDB warehouse (continuous values over two pages), then
// new readings and a second sync from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUsgsWaterApi, ORIGIN } = require('./recorded/usgsWaterApi');
const connector = require('../main');

const api = createUsgsWaterApi();

runRecordedApiSuite({
  name: 'USGS Water Data',
  type: 'source-usgs-water',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { sites: '01646500', parameter_codes: '00060, 00065', start_date: '2026-12-20' },
  streams: ['monitoring_locations', 'latest_values', 'continuous_values', 'daily_values'],
  first: { monitoring_locations: 1, latest_values: 2, continuous_values: 3, daily_values: 1 },
  second: { monitoring_locations: 1, latest_values: 2, continuous_values: 2, daily_values: 2 },
  after: async ({ warehouse }) => {
    const c = await warehouse("SELECT count(*)::INTEGER AS n, max(value) AS v, max(time)::VARCHAR AS t FROM raw.continuous_values WHERE parameter_code = '00060'");
    assert.deepEqual(c[0], { n: 3, v: 10400, t: '2026-12-27 00:30:00+00' });
    const d = await warehouse('SELECT time::VARCHAR AS t, value, statistic_id FROM raw.daily_values ORDER BY time');
    assert.deepEqual(d[1], { t: '2026-12-27', value: 10250, statistic_id: '00003' });
    const m = await warehouse('SELECT site_type, latitude, drainage_area FROM raw.monitoring_locations');
    assert.deepEqual(m[0], { site_type: 'Stream', latitude: 38.94977, drainage_area: 11560 });
  },
});
