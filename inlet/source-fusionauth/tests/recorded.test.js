'use strict';
// End to end against recorded FusionAuth answers (tests/recorded/fusionauthApi.js,
// sample data written by hand in the shape of FusionAuth's API documentation,
// not captured from a real instance): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new user and audit entry and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFusionauthApi, ORIGIN } = require('./recorded/fusionauthApi');
const connector = require('../main');

const api = createFusionauthApi();

runRecordedApiSuite({
  name: 'FusionAuth',
  type: 'source-fusionauth',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, api_key: ` ${api.key} `, start_date: '2026-12-01' },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /FusionAuth refused the API key/,
  streams: ['tenants', 'applications', 'groups', 'users', 'audit_logs', 'login_records', 'event_logs'],
  first: { tenants: 1, applications: 1, groups: 1, users: 150, audit_logs: 2, login_records: 2, event_logs: 1 },
  // The logs read again from their last entry; the rest whole.
  second: { tenants: 1, applications: 1, groups: 1, users: 151, audit_logs: 2, login_records: 1, event_logs: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/user/search' && r.query.get('startRow') === '100'));
    const [u] = await warehouse("SELECT username, verified, two_factor_enabled, strftime(insert_instant, '%Y-%m-%dT%H:%M:%S') AS t FROM raw.users WHERE id = 'u-001'");
    assert.deepEqual(u, { username: 'richard', verified: true, two_factor_enabled: true, t: '2026-12-01T10:00:00' });
    const [l] = await warehouse("SELECT application_id, ip_address FROM raw.login_records WHERE user_id = 'u-002'");
    assert.deepEqual(l, { application_id: '', ip_address: '192.0.2.2' });
    const [a] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.audit_logs');
    assert.equal(a.n, 3);
  },
});
