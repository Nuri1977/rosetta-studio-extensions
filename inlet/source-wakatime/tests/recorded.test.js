'use strict';
// End to end against recorded WakaTime answers (tests/recorded/wakatimeApi.js,
// sample data written by hand in the shape of WakaTime's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new project and goal, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWakatimeApi, ORIGIN } = require('./recorded/wakatimeApi');
const connector = require('../main');

const api = createWakatimeApi();

runRecordedApiSuite({
  name: 'WakaTime',
  type: 'source-wakatime',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /WakaTime refused the API key \(Unauthorized\)/,
  streams: ['summaries', 'projects', 'goals', 'machines'],
  // With no start date, summaries cover the last 14 days, today included.
  first: { summaries: 14, projects: 101, goals: 1, machines: 1 },
  // Summaries read again from the last day saved (today); the rest is read whole.
  second: { summaries: 1, projects: 102, goals: 2, machines: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/users/current/projects' && r.query.get('page') === '2'));
    const [s] = await warehouse('SELECT COUNT(*)::INTEGER AS n, COUNT(DISTINCT date)::INTEGER AS days, MIN(total_seconds) AS secs FROM raw.summaries');
    assert.deepEqual(s, { n: 14, days: 14, secs: 7200.5 });
    const [p] = await warehouse("SELECT name, repository FROM raw.projects WHERE id = 'p1'");
    assert.equal(JSON.parse(p.repository).full_name, 'me/project-1');
  },
});
