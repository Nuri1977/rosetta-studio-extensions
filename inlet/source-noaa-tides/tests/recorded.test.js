'use strict';
// End to end against a recorded NOAA Tides and Currents API
// (tests/recorded/noaaTidesApi.js, sample data written by hand in the shape of
// the documented API, not captured from the real service): check, discover, a
// first sync into a DuckDB warehouse, then a new reading and a second sync
// from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNoaaTidesApi, ORIGIN } = require('./recorded/noaaTidesApi');
const connector = require('../main');

const api = createNoaaTidesApi();

runRecordedApiSuite({
  name: 'NOAA Tides and Currents',
  type: 'source-noaa-tides',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { station: '9414290', start_date: '2026-12-26' },
  streams: ['stations', 'water_levels', 'tide_predictions', 'air_temperature'],
  first: { stations: 2, water_levels: 3, tide_predictions: 2, air_temperature: 1 },
  second: { stations: 2, water_levels: 2, tide_predictions: 2, air_temperature: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT time::VARCHAR AS t, value FROM raw.water_levels ORDER BY time');
    assert.equal(rows.length, 4);
    assert.deepEqual(rows[0], { t: '2026-12-26 23:54:00+00', value: 1.512 });
    assert.equal(rows[2].value, null);
    const p = await warehouse("SELECT type, value FROM raw.tide_predictions ORDER BY time");
    assert.deepEqual(p.map((r) => r.type), ['H', 'L']);
  },
});
