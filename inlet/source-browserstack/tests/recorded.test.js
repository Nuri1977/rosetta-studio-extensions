'use strict';
// End to end against recorded BrowserStack answers
// (tests/recorded/browserstackApi.js, sample data written by hand in the
// shape of BrowserStack's REST API documentation, not captured from a real
// account): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new build and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBrowserStackApi, ORIGIN } = require('./recorded/browserstackApi');
const connector = require('../main');

const api = createBrowserStackApi();

runRecordedApiSuite({
  name: 'BrowserStack',
  type: 'source-browserstack',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { username: api.user, access_key: ` ${api.key} ` },
  badConfig: { username: api.user, access_key: 'wrong' },
  badMessage: /BrowserStack refused the username or access key \(Invalid credentials\)/,
  streams: ['projects', 'builds', 'sessions'],
  first: { projects: 1, builds: 120, sessions: 6 },
  second: { projects: 1, builds: 121, sessions: 6 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/automate/builds.json' && r.query.get('offset') === '100'), 'follows offset');
    const [s] = await warehouse("SELECT build_id AS b, status AS s, browser AS w FROM raw.sessions WHERE hashed_id = 'b1s2'");
    assert.deepEqual({ ...s }, { b: 'b1', s: 'failed', w: 'chrome' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.builds WHERE status = 'failed'"), 20);
    assert.equal(await n("SELECT count(*) AS n FROM raw.builds WHERE build_tag = 'nightly'"), 1);
  },
});
