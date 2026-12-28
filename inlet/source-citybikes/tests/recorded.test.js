'use strict';
// End to end against recorded CityBikes answers (tests/recorded/citybikesApi.js,
// sample data written by hand in the shape of the CityBikes API
// documentation, not captured from the real API): check, discover, a first
// sync of both streams into a DuckDB warehouse, then one station changes and
// a second sync keeps the readings from the saved time on. Needs INLET_DUCKDB_NODE_API
// (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCitybikesApi, ORIGIN } = require('./recorded/citybikesApi');
const connector = require('../main');

const api = createCitybikesApi();

runRecordedApiSuite({
  name: 'CityBikes',
  type: 'source-citybikes',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { networks: 'Demo-Bikes, river-cycle' },
  badConfig: { networks: 'no-such-network' },
  badMessage: /CityBikes has no network no-such-network/,
  streams: ['networks', 'stations'],
  first: { networks: 2, stations: 3 },
  second: { networks: 2, stations: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT free_bikes, empty_slots, ebikes FROM raw.stations WHERE id = 'demo-bikes-1' ORDER BY timestamp");
    assert.deepEqual(rows.map((r) => ({ ...r })), [{ free_bikes: 4n, empty_slots: 6n, ebikes: 1n }, { free_bikes: 3n, empty_slots: 7n, ebikes: 1n }]);
    const [n] = await warehouse("SELECT city, country FROM raw.networks WHERE id = 'river-cycle'");
    assert.deepEqual({ ...n }, { city: 'Ohrid', country: 'MK' });
  },
});
