'use strict';
// End to end against a recorded vbb-rest API (tests/recorded/vbbApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a later delay, a new departure and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createVbbApi, ORIGIN } = require('./recorded/vbbApi');
const connector = require('../main');

const api = createVbbApi();

runRecordedApiSuite({
  name: 'VBB',
  type: 'source-vbb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { stops: '900100003', duration: 30 },
  streams: ['stops', 'departures', 'arrivals'],
  first: { stops: 1, departures: 2, arrivals: 1 },
  second: { stops: 1, departures: 3, arrivals: 1 },
  after: async ({ warehouse }) => {
    const d = await warehouse("SELECT line, delay_seconds::INTEGER AS delay, planned_when::VARCHAR AS p, direction FROM raw.departures ORDER BY planned_when");
    assert.deepEqual(d[0], { line: 'U2', delay: 240, p: '2026-12-28 09:00:00+00', direction: 'S+U Pankow' });
    const a = await warehouse('SELECT cancelled, origin, product FROM raw.arrivals');
    assert.deepEqual(a[0], { cancelled: true, origin: 'S Westkreuz', product: 'suburban' });
  },
});
