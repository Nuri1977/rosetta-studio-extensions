'use strict';
// End to end against recorded Northflank answers (tests/recorded/northflankApi.js,
// sample data written by hand in the shape of Northflank's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new project and service, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNorthflankApi, ORIGIN } = require('./recorded/northflankApi');
const connector = require('../main');

const api = createNorthflankApi();

runRecordedApiSuite({
  name: 'Northflank',
  type: 'source-northflank',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Northflank refused the API token \(Unauthorized\)/,
  streams: ['projects', 'services', 'jobs', 'addons'],
  first: { projects: 101, services: 1, jobs: 1, addons: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { projects: 102, services: 2, jobs: 1, addons: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/projects' && r.query.get('cursor') === '100'));
    const [s] = await warehouse("SELECT service_type, build_status, deployment_status FROM raw.services WHERE id = 'api'");
    assert.deepEqual(s, { service_type: 'combined', build_status: 'SUCCESS', deployment_status: 'COMPLETED' });
    const [a] = await warehouse("SELECT project_id, type, version FROM raw.addons WHERE id = 'db'");
    assert.deepEqual(a, { project_id: 'project-1', type: 'postgres', version: '16' });
  },
});
