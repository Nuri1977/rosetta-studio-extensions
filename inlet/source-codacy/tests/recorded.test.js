'use strict';
// End to end against recorded Codacy answers (tests/recorded/codacyApi.js,
// sample data written by hand in the shape of Codacy's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a new
// issue and pull request and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCodacyApi, ORIGIN } = require('./recorded/codacyApi');
const connector = require('../main');

const api = createCodacyApi();

runRecordedApiSuite({
  name: 'Codacy',
  type: 'source-codacy',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, provider: 'gh', organization: ' acme ' },
  badConfig: { api_token: 'wrong', organization: 'acme' },
  badMessage: /Codacy refused the API token/,
  streams: ['organizations', 'repositories', 'repository_analysis', 'issues', 'pull_requests', 'people'],
  first: { organizations: 1, repositories: 3, repository_analysis: 3, issues: 4, pull_requests: 1, people: 1 },
  second: { organizations: 1, repositories: 3, repository_analysis: 3, issues: 5, pull_requests: 2, people: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT repository, issue_id, severity, tool FROM raw.issues WHERE repository = 'web' ORDER BY issue_id");
    assert.deepEqual(rows.map((r) => r.severity), ['Warning', 'Info', 'Info']);
    assert.equal(rows[0].tool, 'ESLint');
    const [a] = await warehouse("SELECT grade_letter, coverage_percentage FROM raw.repository_analysis WHERE repository = 'api'");
    assert.deepEqual(a, { grade_letter: 'B', coverage_percentage: 80.5 });
  },
});
