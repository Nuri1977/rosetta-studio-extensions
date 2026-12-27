'use strict';
// End to end against recorded OpenSearch answers (tests/recorded/opensearchApi.js,
// sample data written by hand in the shape of OpenSearch's API reference, not
// captured from a real cluster): check, discover, a first sync of every stream
// into a DuckDB warehouse (two pages of ISM policies, with one 503 answer on
// the way), then a deleted index, a new data stream and a changed policy, and
// a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenSearchApi, ORIGIN } = require('./recorded/opensearchApi');
const connector = require('../main');

const api = createOpenSearchApi();

runRecordedApiSuite({
  name: 'OpenSearch',
  type: 'source-opensearch',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ` ${ORIGIN}// `, username: ` ${api.user} `, password: api.password },
  badConfig: { url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /OpenSearch refused the sign-in \(Authentication finally failed\)/,
  streams: ['indices', 'nodes', 'cluster_health', 'aliases', 'data_streams', 'ism_policies'],
  first: { indices: 40, nodes: 3, cluster_health: 1, aliases: 1, data_streams: 0, ism_policies: 105 },
  second: { indices: 39, nodes: 3, cluster_health: 1, aliases: 1, data_streams: 1, ism_policies: 105 },
  after: async ({ warehouse, n }) => {
    const [p] = await warehouse("SELECT default_state, schema_version::INTEGER AS schema_version, states->0->>'name' AS first_state FROM raw.ism_policies WHERE policy_id = 'policy_1'");
    assert.deepEqual(p, { default_state: 'warm', schema_version: 21, first_state: 'hot' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.indices'), 39);
    assert.equal(await n('SELECT count(*) AS n FROM raw.nodes WHERE is_cluster_manager'), 1);
    assert.equal(await n('SELECT sum(docs_deleted) AS n FROM raw.indices'), 39);
  },
});
