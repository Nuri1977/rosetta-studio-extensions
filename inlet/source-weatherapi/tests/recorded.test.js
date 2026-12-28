'use strict';
// End to end against recorded WeatherAPI.com answers
// (tests/recorded/weatherApi.js, sample data written by hand in the shape of
// the WeatherAPI.com v1 documentation, not captured from the real API):
// check, discover, a first sync of every stream for two places into a DuckDB
// warehouse (with one rate limit answer on the way), then two new days and a
// second sync that starts a day before the saved hour.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWeatherApi, ORIGIN, KEY } = require('./recorded/weatherApi');
const connector = require('../main');

const api = createWeatherApi();

runRecordedApiSuite({
  name: 'WeatherAPI.com',
  type: 'source-weatherapi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, locations: 'London; Paris', forecast_days: 3, start_date: '2026-12-01' },
  badConfig: { api_key: 'wrong', locations: 'London' },
  badMessage: /WeatherAPI.com refused the API key/,
  streams: ['current', 'forecast_days', 'history_hourly'],
  first: { current: 2, forecast_days: 6, history_hourly: 12 },
  second: { current: 2, forecast_days: 6, history_hourly: 16 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/history.json' && r.query.get('q') === 'London' && r.query.get('dt') === '2026-12-21'), 'goes on a day before the saved hour');
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(time)::VARCHAR AS t, max(temp_c) AS c FROM raw.history_hourly WHERE location = 'Paris'");
    assert.deepEqual({ ...h }, { n: 10, t: '2026-12-24 12:00:00+00', c: 12 });
    const [c] = await warehouse("SELECT location_name, country, temp_c, is_day FROM raw.current WHERE location = 'London'");
    assert.deepEqual({ ...c }, { location_name: 'London', country: 'United Kingdom', temp_c: 7.3, is_day: true });
  },
});
