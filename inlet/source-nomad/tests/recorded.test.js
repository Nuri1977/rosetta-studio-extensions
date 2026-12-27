'use strict';
// End to end against recorded Nomad answers (tests/recorded/nomadApi.js,
// sample data written by hand in the shape of Nomad's API documentation, not
// captured from a real cluster): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// job and allocation, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNomadApi, ORIGIN } = require('./recorded/nomadApi');
const connector = require('../main');

const api = createNomadApi();

runRecordedApiSuite({
  name: 'Nomad',
  type: 'source-nomad',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/v1/`, token: ` ${api.key} `, namespace: '*' },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Nomad refused the token/,
  streams: ['jobs', 'nodes', 'allocations', 'deployments', 'evaluations'],
  first: { jobs: 2, nodes: 1, allocations: 201, deployments: 1, evaluations: 1 },
  // Every stream is read whole each time.
  second: { jobs: 3, nodes: 1, allocations: 202, deployments: 1, evaluations: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/allocations' && r.query.get('next_token') === 'a-201'));
    const [j] = await warehouse("SELECT namespace, priority::INTEGER AS priority, strftime(submit_time, '%Y-%m-%dT%H:%M:%S') AS t FROM raw.jobs WHERE id = 'job-2'");
    assert.deepEqual(j, { namespace: 'prod', priority: 50, t: '2026-09-21T14:15:20' });
    const [a] = await warehouse("SELECT client_status, task_states->>'$.web.State' AS s FROM raw.allocations WHERE id = 'a-003'");
    assert.deepEqual(a, { client_status: 'failed', s: 'running' });
  },
});
