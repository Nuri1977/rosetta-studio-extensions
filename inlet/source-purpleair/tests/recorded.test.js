'use strict';
// End to end against a recorded PurpleAir API (tests/recorded/purpleAirApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real API): check with a refused key, discover, a first sync of two
// sensors into a DuckDB warehouse, then new hours and a second sync from the
// saved hour less a day. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPurpleAirApi, ORIGIN, KEY } = require('./recorded/purpleAirApi');
const connector = require('../main');

const api = createPurpleAirApi();

runRecordedApiSuite({
  name: 'PurpleAir',
  type: 'source-purpleair',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, sensor_indexes: '131075, 98765', average: '60', start_date: '2026-12-15' },
  badConfig: { api_key: 'wrong', sensor_indexes: '131075' },
  badMessage: /PurpleAir refused the key: The provided api_key was not valid/,
  streams: ['sensor_history', 'sensors'],
  first: { sensor_history: 3, sensors: 2 },
  second: { sensor_history: 6, sensors: 2 },
  after: async ({ warehouse }) => {
    const [h] = await warehouse("SELECT pm2_5_atm AS pm, time_stamp::VARCHAR AS t FROM raw.sensor_history WHERE sensor_index = 131075 ORDER BY t DESC LIMIT 1");
    assert.deepEqual({ ...h }, { pm: 11.2, t: '2026-12-20 03:00:00+00' });
    const [s] = await warehouse('SELECT name, pm2_5, location_type::INT AS location_type FROM raw.sensors WHERE sensor_index = 98765 LIMIT 1');
    assert.deepEqual({ ...s }, { name: 'Demo Office', pm2_5: 3.2, location_type: 1 });
  },
});
