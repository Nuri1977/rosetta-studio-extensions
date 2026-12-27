'use strict';
// End to end against recorded InfluxDB answers (tests/recorded/influxdbApi.js,
// sample data written by hand in the shape of InfluxDB's v2 API documentation,
// not captured from a real instance): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new task run and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createInfluxdbApi, ORIGIN } = require('./recorded/influxdbApi');
const connector = require('../main');

const api = createInfluxdbApi();

runRecordedApiSuite({
  name: 'InfluxDB',
  type: 'source-influxdb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v2/`, token: ` ${api.key} `, org: 'acme', start_date: '2026-12-01' },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /InfluxDB refused the token/,
  streams: ['organizations', 'buckets', 'tasks', 'task_runs', 'dashboards', 'labels'],
  first: { organizations: 1, buckets: 120, tasks: 2, task_runs: 3, dashboards: 1, labels: 1 },
  // Task runs read only those scheduled after the last one read.
  second: { organizations: 1, buckets: 120, tasks: 2, task_runs: 1, dashboards: 1, labels: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/buckets' && r.query.get('offset') === '100'));
    assert.ok(requests.some((r) => r.path.endsWith('/runs') && r.query.get('afterTime') === '2026-12-20T09:00:00.000Z'));
    const [b] = await warehouse("SELECT name, retention_seconds::INTEGER AS s FROM raw.buckets WHERE id = '0000000000000067'");
    assert.deepEqual(b, { name: 'bucket-3', s: 2592000 });
    const [d] = await warehouse('SELECT cell_count::INTEGER AS n, strftime(updated_at, \'%Y-%m-%d\') AS u FROM raw.dashboards');
    assert.deepEqual(d, { n: 2, u: '2026-10-02' });
    const [r] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.task_runs');
    assert.equal(r.n, 4);
  },
});
