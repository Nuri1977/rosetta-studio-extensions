'use strict';
// End to end against recorded NOAA Climate Data Online answers
// (tests/recorded/noaa-cdoApi.js, sample data written by hand in the shape of
// the CDO web services v2 documentation, not captured from the real
// service): check, discover, a first sync of 200 days of three daily values
// at two stations, the stations of one country and the datasets into a
// DuckDB warehouse (paging), then a new day and a second sync that reads the
// last week again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNoaaCdoApi, ORIGIN, DAY, TOKEN, STATIONS } = require('./recorded/noaa-cdoApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createNoaaCdoApi(today);
const start = new Date(today - 200 * DAY).toISOString().slice(0, 10);
const days = 199; // up to two days ago

runRecordedApiSuite({
  name: 'NOAA Climate Data Online',
  type: 'source-noaa-cdo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: TOKEN, station_ids: `${STATIONS[0].toLowerCase()}, ${STATIONS[1]}`, datatypes: 'tmax,TMIN, PRCP', location_id: 'fips:mk', start_date: start, lookback_days: 7 },
  badConfig: { token: TOKEN, station_ids: 'USW00094728' },
  badMessage: /GHCN daily station ids/,
  streams: ['daily_observations', 'stations', 'datasets'],
  first: { daily_observations: days * 2 * 3, stations: 1200, datasets: 3 },
  second: { daily_observations: 9 * 2 * 3, stations: 1200, datasets: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/data') && r.query.getAll('stationid').length === 2 && r.query.getAll('datatypeid').join(',') === 'TMAX,TMIN,PRCP' && r.query.get('offset') === '1001' && r.query.get('units') === 'metric'), 'asks for each station and data type, and the second page');
    assert.equal(await n("SELECT count(*) AS n FROM raw.daily_observations WHERE datatype = 'SNOW'"), 0);
    assert.equal(await n('SELECT count(*) AS n FROM raw.daily_observations'), (days + 1) * 2 * 3);
    const [o] = await warehouse(`SELECT value FROM raw.daily_observations WHERE station = '${STATIONS[1]}' AND datatype = 'TMAX' LIMIT 1`);
    assert.equal(o.value, 12.5);
    const [s] = await warehouse(`SELECT elevation, elevation_unit FROM raw.stations WHERE id = '${STATIONS[0]}'`);
    assert.deepEqual({ ...s }, { elevation: 240, elevation_unit: 'METERS' });
  },
});
