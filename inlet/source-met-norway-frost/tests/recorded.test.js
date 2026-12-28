'use strict';
// End to end against a recorded MET Norway Frost API (tests/recorded/frostApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real API): check with a refused client ID, discover, a first sync
// of two stations (one with no values yet, a 404) into a DuckDB warehouse,
// then new values and a second sync from the saved time less two days.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFrostApi, ORIGIN } = require('./recorded/frostApi');
const connector = require('../main');

const api = createFrostApi();

runRecordedApiSuite({
  name: 'MET Norway Frost',
  type: 'source-met-norway-frost',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { client_id: 'demo-client-id', sources: 'SN18700, SN50540', elements: 'air_temperature, wind_speed', start_date: '2026-12-15' },
  badConfig: { client_id: 'wrong', sources: 'SN18700' },
  badMessage: /Frost refused the client ID: Invalid authentication credentials/,
  streams: ['observations', 'stations', 'elements'],
  first: { observations: 3, stations: 2, elements: 2 },
  second: { observations: 6, stations: 2, elements: 2 },
  after: async ({ warehouse }) => {
    const [o] = await warehouse("SELECT value, unit, reference_time::VARCHAR AS t FROM raw.observations WHERE source_id = 'SN50540:0' LIMIT 1");
    assert.deepEqual({ ...o }, { value: 5.5, unit: 'degC', t: '2026-12-21 06:00:00+00' });
    const [s] = await warehouse("SELECT latitude, short_name FROM raw.stations WHERE id = 'SN18700' LIMIT 1");
    assert.deepEqual({ ...s }, { latitude: 59.9423, short_name: 'Blindern' });
  },
});
