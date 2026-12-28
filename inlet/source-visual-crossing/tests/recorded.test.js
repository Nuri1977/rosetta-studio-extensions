'use strict';
// End to end against recorded Visual Crossing answers
// (tests/recorded/visual-crossingApi.js, sample data written by hand in the
// shape of the Timeline Weather API documentation, not captured from the real
// service): check, discover, a first sync of ten days and their hours, up to
// tomorrow's forecast, and the current conditions of two places into a
// DuckDB warehouse, then three days more and a second sync that reads the
// last two days again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createVisualCrossingApi, ORIGIN } = require('./recorded/visual-crossingApi');
const connector = require('../main');

const D = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createVisualCrossingApi(today);
const start = today - 9 * D;

runRecordedApiSuite({
  name: 'Visual Crossing Weather',
  type: 'source-visual-crossing',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: api.KEY, locations: 'Skopje,MK; London,UK', start_date: new Date(start).toISOString().slice(0, 10) },
  badConfig: { api_key: 'wrong', locations: 'Skopje,MK' },
  badMessage: /No account found with API key/,
  streams: ['days', 'hours', 'current_conditions'],
  first: { days: 2 * 11, hours: 2 * 11 * 24, current_conditions: 2 },
  second: { days: 2 * 3, hours: 2 * 3 * 24, current_conditions: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/Skopje%2CMK/' + new Date(start).toISOString().slice(0, 10) + '/' + new Date(today + D).toISOString().slice(0, 10))), 'asks for the place and the days');
    const [d] = await warehouse("SELECT count(*)::INT AS n, max(date)::TEXT AS m FROM raw.days WHERE location = 'London,UK'");
    assert.deepEqual({ ...d }, { n: 11, m: new Date(today + D).toISOString().slice(0, 10) });
    const [h] = await warehouse("SELECT local_time, strftime(\"time\" AT TIME ZONE 'UTC', '%H:%M') AS t, preciptype->>'$[0]' AS p FROM raw.hours WHERE location = 'Skopje,MK' AND date = DATE '" + new Date(start).toISOString().slice(0, 10) + "' AND local_time = '05:00:00'");
    assert.deepEqual({ ...h }, { local_time: '05:00:00', t: '05:00', p: 'rain' });
    const [c] = await warehouse("SELECT resolved_address, timezone FROM raw.current_conditions WHERE location = 'Skopje,MK'");
    assert.deepEqual({ ...c }, { resolved_address: 'Skopje, resolved', timezone: 'Europe/Skopje' });
  },
});
