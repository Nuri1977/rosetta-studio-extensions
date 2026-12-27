'use strict';
// End to end against recorded Split answers (tests/recorded/splitApi.js,
// sample data written by hand in the shape of Split's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// feature flag and environment, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSplitApi, ORIGIN } = require('./recorded/splitApi');
const connector = require('../main');

const api = createSplitApi();

runRecordedApiSuite({
  name: 'Split',
  type: 'source-split',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Split refused the Admin API key \(Unauthorized\)/,
  streams: ['workspaces', 'environments', 'feature_flags', 'segments', 'traffic_types'],
  first: { workspaces: 2, environments: 4, feature_flags: 62, segments: 2, traffic_types: 2 },
  // No changed-since filter, so every stream is read whole again.
  second: { workspaces: 2, environments: 5, feature_flags: 63, segments: 2, traffic_types: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/internal/api/v2/splits/ws/ws1' && r.query.get('offset') === '50' && r.query.get('limit') === '50'));
    const [f] = await warehouse("SELECT workspace_id, traffic_type, rollout_status, tags->>'$[0].name' AS tag FROM raw.feature_flags WHERE id = 'fl-ws1-1'");
    assert.deepEqual(f, { workspace_id: 'ws1', traffic_type: 'user', rollout_status: 'Ramping', tag: 'checkout' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.feature_flags WHERE rollout_status = 'Killed'"), 15);
  },
});
