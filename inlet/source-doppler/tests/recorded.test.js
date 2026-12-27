'use strict';
// End to end against recorded Doppler answers (tests/recorded/dopplerApi.js,
// sample data written by hand in the shape of Doppler's API documentation, not
// captured from a real workplace): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new activity log entry and a new group, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDopplerApi, ORIGIN } = require('./recorded/dopplerApi');
const connector = require('../main');

const api = createDopplerApi();

runRecordedApiSuite({
  name: 'Doppler',
  type: 'source-doppler',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Doppler refused the token \(Invalid Auth token\)/,
  streams: ['projects', 'environments', 'configs', 'workplace_users', 'groups', 'activity_logs'],
  first: { projects: 2, environments: 6, configs: 12, workplace_users: 22, groups: 1, activity_logs: 45 },
  // The activity log keeps entries from the saved time on (the newest one again, and the new one); the rest are full refreshes.
  second: { projects: 2, environments: 6, configs: 12, workplace_users: 22, groups: 2, activity_logs: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/logs' && r.query.get('page') === '3'));
    const [c] = await warehouse("SELECT environment, root, locked FROM raw.configs WHERE project = 'web' AND name = 'prd'");
    assert.deepEqual(c, { environment: 'prd', root: true, locked: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.activity_logs WHERE id = 'logNew'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.workplace_users WHERE email = 'u21@example.com'"), 1);
  },
});
