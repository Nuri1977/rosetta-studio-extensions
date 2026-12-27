'use strict';
// End to end against recorded Pterodactyl answers (tests/recorded/pterodactylApi.js,
// sample data written by hand in the shape of the panel's Application API,
// not captured from a real panel): check, discover, a first sync of every
// stream into a DuckDB warehouse (three pages of servers, with one 503 answer
// on the way), then a new server and a suspended one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPterodactylApi, ORIGIN } = require('./recorded/pterodactylApi');
const connector = require('../main');

const api = createPterodactylApi();

runRecordedApiSuite({
  name: 'Pterodactyl',
  type: 'source-pterodactyl',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/application/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /The panel refused the API key \(Unauthenticated\.\)/,
  streams: ['users', 'servers', 'nodes', 'allocations', 'locations', 'nests'],
  first: { users: 2, servers: 210, nodes: 2, allocations: 3, locations: 1, nests: 1 },
  // Every stream is read whole each time.
  second: { users: 2, servers: 211, nodes: 2, allocations: 3, locations: 1, nests: 1 },
  after: async ({ warehouse, n }) => {
    const [s] = await warehouse('SELECT name, suspended, memory::INTEGER AS memory, feature_limits->>\'backups\' AS backups FROM raw.servers WHERE id = 1');
    assert.deepEqual(s, { name: 'mc-1', suspended: true, memory: 2048, backups: '2' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE two_factor'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.allocations WHERE node_id = 1 AND NOT assigned'), 1);
  },
});
