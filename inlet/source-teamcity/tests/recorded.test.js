'use strict';
// End to end against recorded TeamCity answers (tests/recorded/teamcityApi.js,
// sample data written by hand in the shape of TeamCity's REST API
// documentation, not captured from a real server): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one busy answer on the
// way), then a new build and user, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTeamcityApi, ORIGIN } = require('./recorded/teamcityApi');
const connector = require('../main');

const api = createTeamcityApi();

runRecordedApiSuite({
  name: 'TeamCity',
  type: 'source-teamcity',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /TeamCity refused the access token/,
  streams: ['projects', 'build_types', 'builds', 'agents', 'users'],
  first: { projects: 2, build_types: 2, agents: 1, builds: 101, users: 2 },
  // Builds read again from a day before the last start saved (24 builds
  // started after that, plus the new one); the rest is read whole.
  second: { projects: 2, build_types: 2, agents: 1, builds: 25, users: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/app/rest/builds' && /start:100/.test(r.query.get('locator') || '')));
    assert.ok(requests.some((r) => r.path === '/app/rest/builds' && /sinceDate:20261004T130000\+0000/.test(r.query.get('locator') || '')));
    const [b] = await warehouse("SELECT status, agent_name, triggered_by, strftime(start_date AT TIME ZONE 'UTC', '%Y-%m-%d %H:%M') AS s, strftime(finish_date AT TIME ZONE 'UTC', '%H:%M') AS f FROM raw.builds WHERE id = 1003");
    assert.deepEqual(b, { status: 'SUCCESS', agent_name: 'agent-1', triggered_by: 'dev', s: '2026-10-01 11:00', f: '11:10' });
    const [u] = await warehouse('SELECT last_login FROM raw.users WHERE id = 2');
    assert.equal(u.last_login, null);
  },
});
