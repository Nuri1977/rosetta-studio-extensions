'use strict';
// End to end against recorded Coolify answers (tests/recorded/coolifyApi.js,
// sample data written by hand in the shape of Coolify's API documentation, not
// captured from a real Coolify): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// renamed application and a new project, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCoolifyApi, ORIGIN } = require('./recorded/coolifyApi');
const connector = require('../main');

const api = createCoolifyApi();

runRecordedApiSuite({
  name: 'Coolify',
  type: 'source-coolify',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/v1/ `, api_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, api_token: 'wrong' },
  badMessage: /Coolify refused the API token \(Unauthenticated\.\)/,
  streams: ['projects', 'servers', 'applications', 'databases', 'services', 'teams'],
  first: { projects: 2, servers: 2, applications: 4, databases: 1, services: 1, teams: 1 },
  // Every stream is a full refresh, so the second sync reads all again.
  second: { projects: 3, servers: 2, applications: 4, databases: 1, services: 1, teams: 1 },
  after: async ({ n, warehouse }) => {
    const [s] = await warehouse("SELECT name, is_reachable, port::INTEGER AS port FROM raw.servers WHERE uuid = 'srv1'");
    assert.deepEqual(s, { name: 'edge', is_reachable: false, port: 22 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.applications WHERE name = 'web-renamed'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.projects'), 3);
  },
});
