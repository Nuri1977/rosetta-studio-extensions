'use strict';
// End to end against a recorded BART API (tests/recorded/bartApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new advisory and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBartApi, ORIGIN } = require('./recorded/bartApi');
const connector = require('../main');

const api = createBartApi();

runRecordedApiSuite({
  name: 'BART',
  type: 'source-bart',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { station: 'all' },
  streams: ['stations', 'routes', 'departures', 'advisories'],
  first: { stations: 2, routes: 1, departures: 3, advisories: 1 },
  second: { stations: 2, routes: 1, departures: 3, advisories: 1 },
  after: async ({ warehouse }) => {
    const d = await warehouse("SELECT station_abbr, destination_abbr, limited FROM raw.departures ORDER BY station_abbr, destination_abbr");
    assert.deepEqual(d[0], { station_abbr: '12TH', destination_abbr: 'MLBR', limited: false });
    assert.equal(d[2].limited, true);
    const a = await warehouse("SELECT id, station, description FROM raw.advisories WHERE id = '412'");
    assert.deepEqual(a[0], { id: '412', station: 'EMBR', description: 'A 10-minute delay at Embarcadero in the SFO direction.' });
  },
});
