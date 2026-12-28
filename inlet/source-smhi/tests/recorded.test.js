'use strict';
// End to end against a recorded SMHI observations API (tests/recorded/smhiApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real API): check, discover, a first sync of two stations into a
// DuckDB warehouse, then new hours and a second sync that keeps only the hours
// from the saved time on. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSmhiApi, ORIGIN } = require('./recorded/smhiApi');
const connector = require('../main');

const api = createSmhiApi();

runRecordedApiSuite({
  name: 'SMHI Open Data',
  type: 'source-smhi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { station_ids: '98210, 53430', parameter: '1', period: 'latest-months' },
  badConfig: { station_ids: '98210', parameter: '999' },
  badMessage: /SMHI has no parameter 999/,
  streams: ['observations', 'stations', 'parameters'],
  first: { observations: 5, stations: 2, parameters: 2 },
  second: { observations: 8, stations: 2, parameters: 2 },
  after: async ({ warehouse }) => {
    const [o] = await warehouse("SELECT value, quality, observed_at::VARCHAR AS t FROM raw.observations WHERE station_id = '98210' ORDER BY t DESC LIMIT 1");
    assert.deepEqual({ ...o }, { value: 0.3, quality: 'Y', t: '2026-12-10 04:00:00+00' });
    const [s] = await warehouse("SELECT name, height FROM raw.stations WHERE id = '53430' LIMIT 1");
    assert.deepEqual({ ...s }, { name: 'Lund', height: 73 });
  },
});
