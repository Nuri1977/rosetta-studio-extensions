'use strict';
// End to end against recorded Harbor answers (tests/recorded/harborApi.js,
// sample data written by hand in the shape of Harbor's API v2.0 reference, not
// captured from a real registry): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new artifact and audit log entry and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHarborApi, ORIGIN } = require('./recorded/harborApi');
const connector = require('../main');

const api = createHarborApi();

runRecordedApiSuite({
  name: 'Harbor',
  type: 'source-harbor',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: `${ORIGIN}/api/v2.0/`, username: ' robot$reader ', password: 'harbor_recorded_secret' },
  badConfig: { base_url: ORIGIN, username: 'admin', password: 'wrong' },
  badMessage: /Harbor refused the user name or password \(unauthorized\)/,
  streams: ['projects', 'repositories', 'artifacts', 'audit_logs'],
  first: { projects: 2, repositories: 4, artifacts: 4, audit_logs: 150 },
  // Audit log from the newest time read: that entry again and the new one.
  second: { projects: 2, repositories: 4, artifacts: 5, audit_logs: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2.0/audit-logs' && r.query.get('page') === '2'));
    assert.ok(!requests.some((r) => r.path.includes('/repositories/empty')), 'a repository with no artifacts is skipped');
    assert.equal(await n('SELECT count(*) AS n FROM raw.audit_logs'), 151);
    const [a] = await warehouse("SELECT repository_name AS r, size AS s, json_extract_string(tags, '$[0].name') AS t FROM raw.artifacts WHERE id = 104");
    assert.deepEqual({ ...a }, { r: 'library/redis', s: 104000n, t: '7.2' });
    const [p] = await warehouse('SELECT public AS p FROM raw.projects WHERE project_id = 2');
    assert.deepEqual({ ...p }, { p: false });
  },
});
