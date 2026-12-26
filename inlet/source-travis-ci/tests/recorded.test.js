'use strict';
// End to end against recorded Travis CI answers (tests/recorded/travisApi.js,
// sample data written by hand in the shape of Travis CI's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new build and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTravisApi, ORIGIN } = require('./recorded/travisApi');
const connector = require('../main');

const api = createTravisApi();

runRecordedApiSuite({
  name: 'Travis CI',
  type: 'source-travis-ci',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Travis CI refused the API token \(login required\)/,
  streams: ['repositories', 'builds', 'branches', 'crons'],
  first: { repositories: 2, builds: 150, branches: 3, crons: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { repositories: 2, builds: 151, branches: 3, crons: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/builds' && r.query.get('offset') === '100'));
    assert.ok(!requests.some((r) => r.path === '/builds' && r.query.get('offset') === '200'));
    const [b] = await warehouse('SELECT repository_slug AS r, pull_request_number AS p, commit_sha AS c FROM raw.builds WHERE id = 5014');
    assert.deepEqual({ ...b, p: Number(b.p) }, { r: 'example/app-1', p: 14, c: 'abc14' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.branches WHERE repository_id = 1 AND last_build_id IS NULL"), 1);
  },
});
