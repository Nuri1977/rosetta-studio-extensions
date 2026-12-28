'use strict';
// End to end against recorded MBTA answers (tests/recorded/mbtaApi.js, sample
// data written by hand in the shape of the MBTA V3 API documentation, not
// captured from the real API): check (and a refused key), discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then new stops and a second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMbtaApi, ORIGIN } = require('./recorded/mbtaApi');
const connector = require('../main');

const api = createMbtaApi();

runRecordedApiSuite({
  name: 'MBTA',
  type: 'source-mbta',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { route_types: '0, 1' },
  badConfig: { route_types: '1', api_key: 'bad' },
  badMessage: /refused the API key \(forbidden\)/,
  streams: ['routes', 'stops', 'alerts'],
  first: { routes: 2, stops: 7, alerts: 1 },
  second: { routes: 2, stops: 9, alerts: 1 },
  after: async ({ warehouse }) => {
    const [r] = await warehouse("SELECT long_name, type, line_id, direction_names FROM raw.routes WHERE id = 'Red'");
    assert.deepEqual({ ...r, direction_names: JSON.parse(r.direction_names) }, { long_name: 'Red Line', type: 1n, line_id: 'line-Red', direction_names: ['South', 'North'] });
    const [s] = await warehouse("SELECT parent_station, platform_name, location_type FROM raw.stops WHERE id = '7008'");
    assert.deepEqual({ ...s }, { parent_station: 'place-pktrm', platform_name: 'Track 8', location_type: 0n });
    const [al] = await warehouse("SELECT effect, severity, updated_at::VARCHAR AS u FROM raw.alerts");
    assert.deepEqual({ ...al }, { effect: 'DELAY', severity: 5n, u: '2026-12-28 12:40:00+00' });
  },
});
