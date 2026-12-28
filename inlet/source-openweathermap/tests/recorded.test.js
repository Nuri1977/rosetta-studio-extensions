'use strict';
// End to end against recorded OpenWeatherMap answers
// (tests/recorded/openweathermapApi.js, sample data written by hand in the
// shape of the OpenWeatherMap API documentation, not captured from the real
// API): check, discover, a first sync of every stream for two cities into a
// DuckDB warehouse (with one rate limit answer on the way), then an hour later
// a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenweathermapApi, ORIGIN } = require('./recorded/openweathermapApi');
const connector = require('../main');

const api = createOpenweathermapApi();

runRecordedApiSuite({
  name: 'OpenWeatherMap',
  type: 'source-openweathermap',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' owm-key ', cities: 'Skopje,MK; London,GB' },
  badConfig: { api_key: 'wrong', cities: 'Skopje,MK' },
  badMessage: /OpenWeatherMap refused the API key/,
  streams: ['cities', 'current_weather', 'forecast'],
  first: { cities: 2, current_weather: 2, forecast: 6 },
  second: { cities: 2, current_weather: 2, forecast: 6 },
  after: async ({ warehouse }) => {
    const [w] = await warehouse("SELECT weather, temp, city_id::INT AS c, query FROM raw.current_weather WHERE name = 'Skopje'");
    assert.deepEqual({ ...w }, { weather: 'Clear', temp: 3.5, c: 785842, query: 'Skopje,MK' });
    const [f] = await warehouse("SELECT count(*)::INT AS n, max(city_id)::INT AS c, max(rain_3h) AS r FROM raw.forecast WHERE query = 'London,GB'");
    assert.deepEqual({ ...f }, { n: 3, c: 2643743, r: 0.4 });
    const [g] = await warehouse("SELECT state FROM raw.cities WHERE query = 'London,GB'");
    assert.deepEqual({ ...g }, { state: 'England' });
  },
});
