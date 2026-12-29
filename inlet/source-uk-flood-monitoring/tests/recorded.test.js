'use strict';
// End to end against a recorded Environment Agency flood monitoring API
// (tests/recorded/ukFloodMonitoringApi.js, sample data written by hand in the
// shape of the documented API, not captured from the real service): check,
// discover, a first sync into a DuckDB warehouse (flood areas over two pages),
// then a new reading and a second sync from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUkFloodMonitoringApi, ORIGIN } = require('./recorded/ukFloodMonitoringApi');
const connector = require('../main');

const api = createUkFloodMonitoringApi();

runRecordedApiSuite({
  name: 'Environment Agency Flood Monitoring',
  type: 'source-uk-flood-monitoring',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { stations: '1491TH', start_date: '2026-12-01' },
  streams: ['floods', 'flood_areas', 'stations', 'measures', 'latest_readings', 'readings'],
  first: { floods: 1, flood_areas: 520, stations: 1, measures: 1, latest_readings: 1, readings: 3 },
  second: { floods: 1, flood_areas: 520, stations: 1, measures: 1, latest_readings: 1, readings: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT count(*)::INTEGER AS n, max(date_time)::VARCHAR AS t, max(value) AS v FROM raw.readings');
    assert.deepEqual(rows[0], { n: 4, t: '2026-12-27 10:45:00+00', v: 1.27 });
    const f = await warehouse('SELECT time_raised::VARCHAR AS t, severity_level::INTEGER AS severity_level FROM raw.floods');
    assert.deepEqual(f[0], { t: '2026-12-27 09:12:00+00', severity_level: 3 });
  },
});
