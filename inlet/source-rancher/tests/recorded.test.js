'use strict';
// End to end against recorded Rancher answers (tests/recorded/rancherApi.js,
// sample data written by hand in the shape of Rancher's v3 API, not captured
// from a real server): check, discover, a first sync of every stream into a
// DuckDB warehouse (two pages of users, with one rate limit answer on the
// way), then a new node and an active cluster, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRancherApi, ORIGIN } = require('./recorded/rancherApi');
const connector = require('../main');

const api = createRancherApi();

runRecordedApiSuite({
  name: 'Rancher',
  type: 'source-rancher',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/v3/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'token-x:wrong' },
  badMessage: /Rancher refused the API key \(must authenticate\)/,
  streams: ['clusters', 'nodes', 'projects', 'users', 'global_role_bindings'],
  first: { clusters: 2, nodes: 3, projects: 2, users: 5, global_role_bindings: 1 },
  // Every stream is read whole each time.
  second: { clusters: 2, nodes: 4, projects: 2, users: 5, global_role_bindings: 1 },
  after: async ({ warehouse }) => {
    const [c] = await warehouse("SELECT state, kubernetes_version, labels->>'env' AS env FROM raw.clusters WHERE id = 'c-abc12'");
    assert.deepEqual(c, { state: 'active', kubernetes_version: 'v1.29.8+k3s1', env: 'edge' });
    const [nd] = await warehouse("SELECT os, control_plane FROM raw.nodes WHERE id = 'local:m-1'");
    assert.deepEqual(nd, { os: 'Ubuntu 22.04.4 LTS', control_plane: true });
  },
});
