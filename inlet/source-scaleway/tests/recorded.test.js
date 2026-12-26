'use strict';
// End to end against recorded Scaleway answers (tests/recorded/scalewayApi.js,
// sample data written by hand in the shape of Scaleway's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// server and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createScalewayApi, ORIGIN } = require('./recorded/scalewayApi');
const connector = require('../main');

const api = createScalewayApi();

runRecordedApiSuite({
  name: 'Scaleway',
  type: 'source-scaleway',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { secret_key: ` ${api.key} `, zones: 'fr-par-1, nl-ams-1', regions: 'fr-par,nl-ams' },
  badConfig: { secret_key: 'wrong' },
  badMessage: /Scaleway refused the secret key \(authentication is denied\)/,
  streams: ['projects', 'servers', 'kubernetes_clusters', 'database_instances'],
  first: { projects: 1, servers: 131, kubernetes_clusters: 1, database_instances: 1 },
  // Every stream is read whole again, with the new server.
  second: { projects: 1, servers: 132, kubernetes_clusters: 1, database_instances: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/instance/v1/zones/fr-par-1/servers' && r.query.get('page') === '2'));
    assert.ok(!requests.some((r) => r.path.includes('pl-waw')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.servers WHERE zone = 'nl-ams-1'"), 1);
    const [r] = await warehouse('SELECT engine AS e, region AS g FROM raw.database_instances');
    assert.deepEqual({ ...r }, { e: 'PostgreSQL-16', g: 'nl-ams' });
  },
});
