'use strict';
// End to end against a recorded World Air Quality Index API
// (tests/recorded/aqicnApi.js, sample data written by hand in the shape of the
// documented API, not captured from the real API): check with a refused token,
// discover, a first sync of two stations into a DuckDB warehouse, then a new
// hour at one station and a second sync that adds it.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAqicnApi, ORIGIN, TOKEN } = require('./recorded/aqicnApi');
const connector = require('../main');

const api = createAqicnApi();

runRecordedApiSuite({
  name: 'World Air Quality Index',
  type: 'source-aqicn',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: TOKEN, stations: 'skopje, @1451' },
  badConfig: { token: 'wrong', stations: 'skopje' },
  badMessage: /refused the request: Invalid key/,
  streams: ['current', 'forecast'],
  first: { current: 2, forecast: 6 },
  second: { current: 2, forecast: 6 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT aqi, pm25, measured_at::VARCHAR AS t FROM raw.current WHERE idx = 9356 ORDER BY t");
    assert.deepEqual(rows.map((r) => ({ ...r })), [{ aqi: 155, pm25: 155, t: '2026-12-27 08:00:00+00' }, { aqi: 162, pm25: 162, t: '2026-12-27 09:00:00+00' }]);
    const [d] = await warehouse('SELECT aqi, so2 FROM raw.current WHERE idx = 1451 LIMIT 1');
    assert.deepEqual({ ...d }, { aqi: null, so2: 3 });
  },
});
