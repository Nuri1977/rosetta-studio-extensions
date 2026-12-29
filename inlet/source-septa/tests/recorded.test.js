'use strict';
// End to end against a recorded SEPTA real-time API (tests/recorded/septaApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real service): check, discover, a first sync into a DuckDB warehouse,
// then more trains and vehicles and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSeptaApi, ORIGIN } = require('./recorded/septaApi');
const connector = require('../main');

const api = createSeptaApi();

runRecordedApiSuite({
  name: 'SEPTA',
  type: 'source-septa',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { stations: 'Suburban Station', results: 5 },
  streams: ['trains', 'vehicles', 'departures', 'alerts'],
  first: { trains: 2, vehicles: 1, departures: 2, alerts: 2 },
  second: { trains: 3, vehicles: 2, departures: 2, alerts: 2 },
  after: async ({ warehouse }) => {
    const d = await warehouse("SELECT train_id, direction, status, scheduled_time::VARCHAR AS t FROM raw.departures ORDER BY scheduled_time");
    assert.deepEqual(d[0], { train_id: '1556', direction: 'N', status: '2 min', t: '2026-12-28 10:05:00+00' });
    const v = await warehouse("SELECT route, minutes_late::INTEGER AS late, latitude FROM raw.vehicles WHERE vehicle_id = '3268'");
    assert.deepEqual(v[0], { route: '17', late: 4, latitude: 39.95 });
    const t = await warehouse("SELECT minutes_late::INTEGER AS late FROM raw.trains WHERE train_number = '9551'");
    assert.equal(t[0].late, 3);
  },
});
