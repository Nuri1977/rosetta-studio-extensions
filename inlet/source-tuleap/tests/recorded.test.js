'use strict';
// End to end against recorded Tuleap answers (tests/recorded/tuleapApi.js,
// sample data written by hand in the shape of Tuleap's REST API
// documentation, not captured from a real server): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one busy answer on the
// way), then a new and a changed artifact and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTuleapApi, ORIGIN } = require('./recorded/tuleapApi');
const connector = require('../main');

const api = createTuleapApi();

runRecordedApiSuite({
  name: 'Tuleap',
  type: 'source-tuleap',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, access_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, access_key: 'wrong' },
  badMessage: /Tuleap refused the access key/,
  streams: ['projects', 'trackers', 'artifacts', 'user_groups', 'git_repositories'],
  first: { projects: 2, trackers: 1, artifacts: 3, user_groups: 1, git_repositories: 1 },
  second: { projects: 2, trackers: 1, artifacts: 4, user_groups: 1, git_repositories: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT id, status, is_open, submitted_by_name FROM raw.artifacts ORDER BY id');
    assert.deepEqual(rows.map((r) => r.status), ['Closed', 'Closed', 'New', 'New']);
    assert.equal(rows[2].is_open, true);
    assert.equal(rows[0].submitted_by_name, 'Alice (alice)');
  },
});
