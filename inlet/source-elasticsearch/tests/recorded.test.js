'use strict';
// End to end against recorded Elasticsearch answers (tests/recorded/elasticsearchApi.js,
// sample data written by hand in the shape of Elastic's REST API reference, not
// captured from a real cluster): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one 503 answer on the way), then a new index
// and a cluster that turned yellow, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createElasticsearchApi, ORIGIN } = require('./recorded/elasticsearchApi');
const connector = require('../main');

const api = createElasticsearchApi();

runRecordedApiSuite({
  name: 'Elasticsearch',
  type: 'source-elasticsearch',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, username: 'elastic', password: 'wrong' },
  badMessage: /Elasticsearch refused the sign-in \(unable to authenticate/,
  streams: ['indices', 'nodes', 'cluster_health', 'aliases', 'data_streams', 'index_templates'],
  first: { indices: 120, nodes: 2, cluster_health: 1, aliases: 2, data_streams: 1, index_templates: 1 },
  second: { indices: 121, nodes: 2, cluster_health: 1, aliases: 2, data_streams: 1, index_templates: 1 },
  after: async ({ warehouse, n }) => {
    const [i] = await warehouse("SELECT docs_count, store_size_bytes, created_at FROM raw.indices WHERE index = 'logs-001'");
    assert.equal(Number(i.docs_count), 5555);
    assert.equal(Number(i.store_size_bytes), 52000);
    assert.equal(new Date(i.created_at).toISOString(), '2025-12-06T06:46:40.000Z');
    const [h] = await warehouse('SELECT status, unassigned_shards FROM raw.cluster_health');
    assert.equal(h.status, 'yellow');
    assert.equal(await n('SELECT count(*) AS n FROM raw.nodes WHERE is_master'), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.data_streams WHERE timestamp_field = '@timestamp'"), 1);
  },
});
