'use strict';
// End to end against recorded OpenSky answers (tests/recorded/openskyApi.js,
// sample data written by hand in the shape of the OpenSky REST API
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (signed in with an API client,
// read one day at a time, with days that have no flight answered 404), then
// a new snapshot and a new departure and a second sync. Needs
// INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenskyApi, ORIGIN, AUTH } = require('./recorded/openskyApi');
const connector = require('../main');

const api = createOpenskyApi();

runRecordedApiSuite({
  name: 'OpenSky',
  type: 'source-opensky',
  connector,
  api: { origins: { [ORIGIN]: api.handler, [AUTH]: api.auth }, advance: api.advance },
  config: { client_id: 'demo-api-client', client_secret: 'secret', airports: 'lwsk', lamin: 40.8, start_date: '2026-12-26' },
  badConfig: { client_id: 'demo-api-client', client_secret: 'wrong', airports: 'LWSK' },
  badMessage: /Invalid client/,
  streams: ['states', 'arrivals', 'departures'],
  first: { states: 2, arrivals: 1, departures: 0 },
  second: { states: 2, arrivals: 0, departures: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/flights/arrival' && r.headers.authorization === 'Bearer tok-1'), 'asks for flights with the token');
    assert.ok(requests.filter((r) => r.path.startsWith('/api/flights/')).every((r) => Number(r.query.get('end')) - Number(r.query.get('begin')) <= 86400), 'one day at a time');
    const [s] = await warehouse("SELECT count(*)::INT AS n, max(callsign) AS c, max(baro_altitude) AS a FROM raw.states WHERE icao24 = 'abc001'");
    assert.deepEqual({ ...s }, { n: 2, c: 'DEM101', a: 9000.5 });
    const [f] = await warehouse("SELECT departure_airport, arrival_airport, callsign, first_seen::VARCHAR AS t FROM raw.arrivals WHERE airport = 'LWSK'");
    assert.deepEqual({ ...f }, { departure_airport: 'EDDF', arrival_airport: 'LWSK', callsign: 'DEM101', t: '2026-12-27 01:46:40+00' });
  },
});
