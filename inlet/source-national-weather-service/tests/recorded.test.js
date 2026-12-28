'use strict';
// End to end against a recorded National Weather Service API
// (tests/recorded/nationalWeatherServiceApi.js, sample data written by hand in
// the shape of the documented API, not captured from the real service): check,
// discover, a first sync into a DuckDB warehouse that follows the next-page
// links, then a new alert and a new observation and a second sync that asks
// only from the saved times. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNationalWeatherServiceApi, ORIGIN, UA } = require('./recorded/nationalWeatherServiceApi');
const connector = require('../main');

const api = createNationalWeatherServiceApi();

runRecordedApiSuite({
  name: 'National Weather Service',
  type: 'source-national-weather-service',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { user_agent: UA, area: 'ny', station_ids: 'KALB, knyc', start_date: '2026-12-26' },
  badConfig: { user_agent: 'curl' },
  badMessage: /User-Agent header is required/,
  streams: ['alerts', 'stations', 'observations'],
  first: { alerts: 3, stations: 2, observations: 3 },
  second: { alerts: 2, stations: 2, observations: 3 },
  after: async ({ warehouse }) => {
    const [a] = await warehouse("SELECT event, sent::VARCHAR AS s FROM raw.alerts WHERE id LIKE '%a4'");
    assert.deepEqual({ ...a }, { event: 'Flood Watch', s: '2026-12-27 14:30:00+00' });
    const [o] = await warehouse("SELECT temperature, wind_speed, wind_gust FROM raw.observations WHERE station_id = 'KALB' ORDER BY observed_at DESC LIMIT 1");
    assert.deepEqual({ ...o }, { temperature: -1.1, wind_speed: 18.4, wind_gust: null });
    const [s] = await warehouse("SELECT latitude, longitude FROM raw.stations WHERE station_id = 'KALB'");
    assert.deepEqual({ ...s }, { latitude: 42.75, longitude: -73.8 });
  },
});
