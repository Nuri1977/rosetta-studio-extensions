'use strict';
// End to end against recorded Open-Meteo answers
// (tests/recorded/open-meteoApi.js, sample data written by hand in the shape
// of the Open-Meteo API documentation, not captured from the real service):
// check, discover, a first sync of every stream for two places into a DuckDB
// warehouse (with one rate limit answer on the way), then a second,
// incremental sync that reads the last days of past weather again. The data
// is built around today, so the windows are the same whenever the test runs.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenMeteoApi, FORECAST, ARCHIVE, AIR } = require('./recorded/open-meteoApi');
const connector = require('../main');

const DAY = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createOpenMeteoApi(today);

runRecordedApiSuite({
  name: 'Open-Meteo',
  type: 'source-open-meteo',
  connector,
  api: { origins: { [FORECAST]: api.handler, [ARCHIVE]: api.handler, [AIR]: api.handler }, advance: api.advance },
  config: { locations: '41.99, 21.43; 52.37,4.89', forecast_days: 2, start_date: new Date(today - 20 * DAY).toISOString().slice(0, 10), lookback_days: 7 },
  badConfig: { locations: '41.99' },
  badMessage: /latitude,longitude/,
  streams: ['forecast_hourly', 'forecast_daily', 'historical_daily', 'air_quality_hourly'],
  first: { forecast_hourly: 96, forecast_daily: 4, historical_daily: 30, air_quality_hourly: 96 },
  second: { forecast_hourly: 96, forecast_daily: 4, historical_daily: 16, air_quality_hourly: 96 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/forecast' && r.query.get('latitude') === '41.99,52.37' && r.query.get('temperature_unit') === 'celsius'), 'sends the places and units');
    assert.equal(await n('SELECT count(*) AS n FROM raw.historical_daily'), 30);
    const [d] = await warehouse("SELECT location, latitude, elevation, weather_code, sunrise FROM raw.historical_daily WHERE location = '52.37,4.89' ORDER BY date LIMIT 1");
    assert.equal(d.location, '52.37,4.89');
    assert.equal(d.latitude, 52.38);
    assert.equal(d.weather_code, 0n);
    assert.equal(new Date(d.sunrise).toISOString(), new Date(today - 20 * DAY + 6 * 3600000).toISOString());
  },
});
