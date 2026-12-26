'use strict';
// End to end against recorded Gitea answers (tests/recorded/giteaApi.js,
// sample data written by hand in the shape of Gitea's API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// issue and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGiteaApi, ORIGIN } = require('./recorded/giteaApi');
const connector = require('../main');

const api = createGiteaApi();

runRecordedApiSuite({
  name: 'Gitea',
  type: 'source-gitea',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ` ${ORIGIN}/ `, token: ' gt_recorded_token ' },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Gitea refused the access token \(invalid username, password or token\)/,
  streams: ['repositories', 'organizations', 'issues', 'pull_requests', 'releases'],
  first: { repositories: 3, organizations: 1, issues: 130, pull_requests: 40, releases: 2 },
  // Issues and pull requests from an hour before the newest one saved: the two
  // newest of each, and the new issue.
  second: { repositories: 3, organizations: 1, issues: 3, pull_requests: 2, releases: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/repos/issues/search' && r.query.get('page') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.issues'), 131);
    const [p] = await warehouse("SELECT repository AS r, merged AS m, merged_at IS NULL AS u FROM raw.pull_requests WHERE number = 9");
    assert.deepEqual(p, { r: 'acme/docs', m: true, u: false });
    assert.equal(await n("SELECT count(*) AS n FROM raw.releases WHERE prerelease AND repository = 'acme/api'"), 1);
  },
});
