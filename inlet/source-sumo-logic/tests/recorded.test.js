'use strict';
// End to end against recorded Sumo Logic answers (tests/recorded/sumoLogicApi.js,
// sample data written by hand in the shape of Sumo Logic's API documentation,
// not captured from a real organization): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new user and collector, and a second sync. Uses the eu deployment.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSumoLogicApi, ORIGIN } = require('./recorded/sumoLogicApi');
const connector = require('../main');

const api = createSumoLogicApi();

runRecordedApiSuite({
  name: 'Sumo Logic',
  type: 'source-sumo-logic',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { deployment: 'eu', access_id: api.id, access_key: ` ${api.key} ` },
  badConfig: { deployment: 'eu', access_id: api.id, access_key: 'wrong' },
  badMessage: /Sumo Logic refused the access ID or key \(Credential could not be verified\.\)/,
  streams: ['users', 'roles', 'collectors', 'partitions', 'dashboards'],
  first: { users: 101, roles: 1, collectors: 1, partitions: 1, dashboards: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { users: 102, roles: 1, collectors: 2, partitions: 1, dashboards: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/users' && r.query.get('token') === '100'));
    const [u] = await warehouse("SELECT email, is_active, is_mfa_enabled FROM raw.users WHERE id = '0000000000000010'");
    assert.deepEqual(u, { email: 'user10@example.com', is_active: false, is_mfa_enabled: true });
    const [c] = await warehouse('SELECT collector_type, alive, CAST(epoch(last_seen_alive) AS BIGINT) AS s FROM raw.collectors WHERE id = 101');
    assert.deepEqual(c, { collector_type: 'Installable', alive: true, s: 1790000000n });
  },
});
