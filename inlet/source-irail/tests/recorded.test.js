'use strict';
// End to end against a recorded iRail API (tests/recorded/irailApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a changed departure board and a second sync that replaces it.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createIrailApi, ORIGIN } = require('./recorded/irailApi');
const connector = require('../main');

const api = createIrailApi();

runRecordedApiSuite({
  name: 'iRail',
  type: 'source-irail',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { stations: 'BE.NMBS.008892007', lang: 'en' },
  streams: ['stations', 'disturbances', 'departures'],
  first: { stations: 3, disturbances: 1, departures: 2 },
  second: { stations: 3, disturbances: 1, departures: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT train, delay_seconds, platform_changed, has_left, canceled FROM raw.departures ORDER BY time");
    assert.deepEqual(rows[1], { train: 'IC 2131', delay_seconds: 300n, platform_changed: true, has_left: true, canceled: false });
    assert.equal(rows[2].canceled, true);
    const s = await warehouse("SELECT latitude FROM raw.stations WHERE id = 'BE.NMBS.008892007'");
    assert.equal(s[0].latitude, 51.035896);
  },
});
