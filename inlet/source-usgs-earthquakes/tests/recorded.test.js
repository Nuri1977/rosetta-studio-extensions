'use strict';
// End to end against recorded USGS earthquake answers
// (tests/recorded/usgs-earthquakesApi.js, sample data written by hand in the
// shape of the USGS catalog and feed documentation, not captured from the real
// service): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new and a revised
// earthquake and a second, incremental sync that reads the last days again.
// The earthquakes are built around today, so the windows are the same
// whenever the test runs.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUsgsApi, ORIGIN } = require('./recorded/usgs-earthquakesApi');
const connector = require('../main');

const DAY = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createUsgsApi(today);

runRecordedApiSuite({
  name: 'USGS Earthquakes',
  type: 'source-usgs-earthquakes',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { min_magnitude: 2.5, area: '40, 20, 43, 23', start_date: new Date(today - 7 * DAY).toISOString().slice(0, 10) },
  streams: ['earthquakes', 'significant_earthquakes', 'tsunami_alerts'],
  first: { earthquakes: 24, significant_earthquakes: 6, tsunami_alerts: 6 },
  second: { earthquakes: 14, significant_earthquakes: 6, tsunami_alerts: 6 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/fdsnws/event/1/query' && r.query.get('minlatitude') === '40' && r.query.get('maxlongitude') === '23'), 'sends the area');
    assert.equal(await n('SELECT count(*) AS n FROM raw.earthquakes'), 25);
    const [q] = await warehouse("SELECT magnitude, longitude, latitude, depth_km, alert, tsunami FROM raw.earthquakes WHERE id = 'us70000013'");
    assert.deepEqual({ ...q }, { magnitude: 6.1, longitude: 21.53, latitude: 41.9, depth_km: 23, alert: 'yellow', tsunami: 1n });
  },
});
