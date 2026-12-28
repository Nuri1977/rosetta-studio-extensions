'use strict';
// End to end against recorded Launch Library 2 answers
// (tests/recorded/launchLibraryApi.js, sample data written by hand in the
// shape of the API's documentation, not captured from the real API): check,
// discover, a first sync of every stream into a DuckDB warehouse over pages
// of two, then a changed and a new launch and a second sync that starts at
// the saved change time. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLaunchLibraryApi, ORIGIN } = require('./recorded/launchLibraryApi');
const connector = require('../main');

const api = createLaunchLibraryApi();

runRecordedApiSuite({
  name: 'Launch Library 2',
  type: 'source-launch-library',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: 'demo', start_date: '2026-12-01' },
  badConfig: { api_token: 'bad' },
  badMessage: /The Space Devs refused the token \(Invalid token/,
  streams: ['launches', 'agencies', 'astronauts', 'pads'],
  first: { launches: 3, agencies: 2, astronauts: 3, pads: 1 },
  second: { launches: 2, agencies: 2, astronauts: 3, pads: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.headers.authorization === 'Token demo'), 'sends the token as Token <token>');
    assert.ok(requests.some((r) => r.query.get('last_updated__gte') === '2026-12-15T09:00:00.000Z'), 'goes on from the saved change time');
    const [l] = await warehouse("SELECT status, provider_name, rocket_name, mission_orbit, country_code FROM raw.launches WHERE name = 'Demo Rocket | Mission 3' ORDER BY last_updated DESC LIMIT 1");
    assert.deepEqual({ ...l }, { status: 'Launch Failure', provider_name: 'Demo Space', rocket_name: 'Demo Rocket Block 2', mission_orbit: 'Low Earth Orbit', country_code: 'XXX' });
    const [p] = await warehouse('SELECT latitude, longitude FROM raw.pads');
    assert.deepEqual({ ...p }, { latitude: 28.5, longitude: -80.6 });
  },
});
