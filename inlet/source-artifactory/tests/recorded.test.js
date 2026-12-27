'use strict';
// End to end against recorded Artifactory answers (tests/recorded/artifactoryApi.js,
// sample data written by hand in the shape of the Artifactory REST API, not
// captured from a real instance): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// build run and a new user, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createArtifactoryApi, ORIGIN } = require('./recorded/artifactoryApi');
const connector = require('../main');

const api = createArtifactoryApi();

runRecordedApiSuite({
  name: 'Artifactory',
  type: 'source-artifactory',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/ui/repos/tree/General `, access_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, access_token: 'wrong' },
  badMessage: /Artifactory refused the access token \(Bad credentials\)/,
  streams: ['repositories', 'storage', 'builds', 'build_runs', 'users', 'groups'],
  first: { repositories: 3, storage: 2, builds: 2, build_runs: 3, users: 2, groups: 1 },
  second: { repositories: 3, storage: 2, builds: 2, build_runs: 4, users: 3, groups: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/artifactory/api/build/web%20ui'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.build_runs WHERE build_name = 'app-ci'"), 3);
    const [b] = await warehouse("SELECT strftime(last_started, '%Y-%m-%d %H:%M') AS l FROM raw.builds WHERE name = 'app-ci'");
    assert.equal(b.l, '2026-12-03 10:00');
    const [s] = await warehouse("SELECT used_space_in_bytes::BIGINT AS b, files_count::INTEGER AS f FROM raw.storage WHERE repo_key = 'libs-release-local'");
    assert.deepEqual({ ...s }, { b: 3435973837n, f: 120 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.repositories WHERE package_type = 'Npm' AND type = 'REMOTE'"), 1);
  },
});
