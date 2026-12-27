'use strict';
// End to end against recorded MantisBT answers (tests/recorded/mantisbtApi.js,
// sample data written by hand in the shape of MantisBT's REST API reference,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new issue and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMantisbtApi, ORIGIN } = require('./recorded/mantisbtApi');
const connector = require('../main');

const api = createMantisbtApi();

runRecordedApiSuite({
  name: 'MantisBT',
  type: 'source-mantisbt',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: `${ORIGIN}/api/rest/`, api_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, api_token: 'wrong' },
  badMessage: /MantisBT refused the API token \(API token not found\)/,
  streams: ['projects', 'issues', 'issue_notes'],
  first: { projects: 1, issues: 150, issue_notes: 3 },
  second: { projects: 1, issues: 151, issue_notes: 3 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/rest/issues' && r.query.get('page') === '2'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.issues WHERE project_id = 1 AND status = 'new' AND handler = 'sam'"), 76);
    assert.equal(await n('SELECT count(*) AS n FROM raw.issue_notes WHERE issue_id = 2'), 1);
  },
});
