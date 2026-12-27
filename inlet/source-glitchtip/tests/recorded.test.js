'use strict';
// End to end against recorded GlitchTip answers (tests/recorded/glitchtipApi.js,
// sample data written by hand in the shape of GlitchTip's API documentation,
// not captured from a real organization): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new issue and release, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGlitchtipApi, ORIGIN } = require('./recorded/glitchtipApi');
const connector = require('../main');

const api = createGlitchtipApi();

runRecordedApiSuite({
  name: 'GlitchTip',
  type: 'source-glitchtip',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, auth_token: ` ${api.key} `, organization: ' Acme ' },
  badConfig: { url: ORIGIN, auth_token: 'wrong', organization: 'acme' },
  badMessage: /GlitchTip refused the auth token/,
  streams: ['projects', 'issues', 'teams', 'members', 'releases', 'monitors'],
  first: { projects: 1, issues: 101, teams: 1, members: 1, releases: 1, monitors: 1 },
  // Every stream is read whole each time.
  second: { projects: 1, issues: 102, teams: 1, members: 1, releases: 2, monitors: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/0/organizations/acme/issues/' && r.query.get('cursor') === '100'));
    const [i] = await warehouse("SELECT short_id, status, project_slug, count::INTEGER AS n FROM raw.issues WHERE id = '2'");
    assert.deepEqual(i, { short_id: 'WEB-2', status: 'resolved', project_slug: 'web', n: 6 });
    const [p] = await warehouse("SELECT team_slugs FROM raw.projects WHERE id = '1'");
    assert.deepEqual(JSON.parse(p.team_slugs), ['frontend']);
  },
});
