'use strict';
// End to end against recorded NREL Developer Network APIs
// (tests/recorded/nrelApi.js, sample data written by hand in the shape of the
// documented APIs, not captured from the real service): check, a refused key,
// discover, a first sync into a DuckDB warehouse (fuel stations over two
// pages), then a new station and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNrelApi, ORIGIN, KEY } = require('./recorded/nrelApi');
const connector = require('../main');

const api = createNrelApi();

runRecordedApiSuite({
  name: 'NREL Developer Network',
  type: 'source-nrel',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, state: 'co', fuel_type: 'ELEC', locations: '39.74,-105.17' },
  badConfig: { api_key: 'wrong' },
  badMessage: /key was refused/,
  streams: ['fuel_stations', 'utility_rates', 'solar_resource'],
  first: { fuel_stations: 201, utility_rates: 1, solar_resource: 1 },
  second: { fuel_stations: 202, utility_rates: 1, solar_resource: 1 },
  after: async ({ warehouse }) => {
    const s = await warehouse('SELECT station_name, ev_dc_fast_num::INTEGER AS fast, ev_connector_types FROM raw.fuel_stations WHERE id = 2000');
    assert.equal(s[0].station_name, 'New Station');
    assert.equal(s[0].fast, 2);
    assert.deepEqual(JSON.parse(s[0].ev_connector_types), ['J1772', 'J1772COMBO']);
    const u = await warehouse('SELECT utility_name, residential FROM raw.utility_rates');
    assert.deepEqual(u[0], { utility_name: 'Public Service Co of Colorado', residential: 0.1173 });
    const r = await warehouse('SELECT avg_ghi_annual FROM raw.solar_resource');
    assert.equal(r[0].avg_ghi_annual, 4.81);
  },
});
