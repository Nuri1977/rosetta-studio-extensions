'use strict';
// End to end against recorded Solidtime answers (tests/recorded/solidtimeApi.js,
// sample data written by hand in the shape of Solidtime's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// time entry and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSolidtimeApi, ORIGIN } = require('./recorded/solidtimeApi');
const connector = require('../main');

const api = createSolidtimeApi();

runRecordedApiSuite({
  name: 'Solidtime',
  type: 'source-solidtime',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, token: ` ${api.key} `, start_date: '2026-12-01', lookback_days: 7 },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Solidtime refused the token/,
  streams: ['organizations', 'members', 'clients', 'projects', 'tasks', 'tags', 'time_entries'],
  first: { organizations: 1, members: 1, clients: 1, projects: 20, tasks: 1, tags: 1, time_entries: 2 },
  // Time entries read again from seven days before the last start (Dec 12).
  second: { organizations: 1, members: 1, clients: 1, projects: 20, tasks: 1, tags: 1, time_entries: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/projects') && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path.endsWith('/time-entries') && r.query.get('start') === '2026-12-05T09:00:00Z'));
    const [o] = await warehouse('SELECT name, currency, role FROM raw.organizations');
    assert.deepEqual(o, { name: 'Acme', currency: 'EUR', role: 'owner' });
    const [e] = await warehouse("SELECT duration::INTEGER AS d, strftime(\"end\", '%H:%M') AS e, tags->>'$[0]' AS t FROM raw.time_entries WHERE description = 'Work 1'");
    assert.deepEqual(e, { d: 5400, e: '10:30', t: '00000000-0000-4000-8000-000000000300' });
    const [p] = await warehouse("SELECT organization_id FROM raw.projects WHERE name = 'Project 1'");
    assert.equal(p.organization_id, '9a2f0000-0000-4000-8000-000000000001');
  },
});
