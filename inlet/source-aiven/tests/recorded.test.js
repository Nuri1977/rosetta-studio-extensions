'use strict';
// End to end against recorded Aiven answers (tests/recorded/aivenApi.js,
// sample data written by hand in the shape of Aiven's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// service and member, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAivenApi, ORIGIN } = require('./recorded/aivenApi');
const connector = require('../main');

const api = createAivenApi();

runRecordedApiSuite({
  name: 'Aiven',
  type: 'source-aiven',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Aiven refused the API token \(Invalid token\)/,
  streams: ['projects', 'services', 'project_users', 'vpcs', 'integration_endpoints'],
  first: { projects: 3, services: 5, project_users: 6, vpcs: 1, integration_endpoints: 1 },
  // Lists are not paged and have no changed-since filter, so every stream is read whole again.
  second: { projects: 3, services: 6, project_users: 7, vpcs: 1, integration_endpoints: 1 },
  after: async ({ n, warehouse }) => {
    const [s] = await warehouse("SELECT service_type, CAST(disk_space_mb AS INTEGER) AS d, tags->>'$.team' AS team FROM raw.services WHERE project = 'acme-prod' AND service_name = 'kafka-events'");
    assert.deepEqual(s, { service_type: 'kafka', d: 81920, team: 'data' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.project_users WHERE user_email = 'dana@example.com'"), 3);
  },
});
