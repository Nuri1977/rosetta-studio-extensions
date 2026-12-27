'use strict';
// End to end against recorded Synapse admin API answers
// (tests/recorded/synapseApi.js, sample data written by hand in the shape of
// Synapse's admin API documentation, not captured from a real homeserver):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new user and report and a second
// sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSynapseApi, ORIGIN } = require('./recorded/synapseApi');
const connector = require('../main');

const api = createSynapseApi();

runRecordedApiSuite({
  name: 'Matrix Synapse',
  type: 'source-synapse',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/_synapse/admin/`, access_token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, access_token: 'wrong' },
  badMessage: /Synapse refused the access token/,
  streams: ['users', 'rooms', 'event_reports', 'destinations'],
  first: { users: 3, rooms: 2, event_reports: 1, destinations: 2 },
  // Every stream is read whole each time.
  second: { users: 4, rooms: 2, event_reports: 2, destinations: 2 },
  after: async ({ warehouse }) => {
    const [u] = await warehouse("SELECT count(*)::INTEGER AS n, count(*) FILTER (WHERE deactivated)::INTEGER AS gone FROM raw.users");
    assert.deepEqual(u, { n: 4, gone: 1 });
    const [r] = await warehouse("SELECT joined_members::INTEGER AS m FROM raw.rooms WHERE name = 'Random'");
    assert.deepEqual(r, { m: 3 });
  },
});
