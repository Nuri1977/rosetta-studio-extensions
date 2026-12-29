'use strict';
// End to end against a recorded SWAPI API (tests/recorded/swapiApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse (three pages of people),
// then a new person and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSwapiApi, ORIGIN } = require('./recorded/swapiApi');
const connector = require('../main');

const api = createSwapiApi();

runRecordedApiSuite({
  name: 'SWAPI',
  type: 'source-swapi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: {},
  streams: ['films', 'people', 'planets', 'species', 'starships', 'vehicles'],
  first: { films: 6, people: 23, planets: 12, species: 3, starships: 4, vehicles: 2 },
  second: { films: 6, people: 24, planets: 12, species: 3, starships: 4, vehicles: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT count(*)::INTEGER AS n, max(id)::INTEGER AS top, min(created)::VARCHAR AS c FROM raw.people");
    assert.deepEqual(rows, [{ n: 24, top: 24, c: '2014-12-10 14:23:31.88+00' }]);
    const ship = await warehouse("SELECT mglt FROM raw.starships WHERE id = 1");
    assert.deepEqual(ship, [{ mglt: '60' }]);
  },
});
