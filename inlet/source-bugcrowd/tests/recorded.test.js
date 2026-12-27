'use strict';
// End to end against recorded Bugcrowd answers (tests/recorded/bugcrowdApi.js,
// sample data written by hand in the shape of Bugcrowd's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new submission and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBugcrowdApi, ORIGIN } = require('./recorded/bugcrowdApi');
const connector = require('../main');

const api = createBugcrowdApi();

runRecordedApiSuite({
  name: 'Bugcrowd',
  type: 'source-bugcrowd',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token_username: ` ${api.user} `, token_password: ` ${api.key} ` },
  badConfig: { token_username: api.user, token_password: 'wrong' },
  badMessage: /Bugcrowd refused the API token \(Bad credentials\)/,
  streams: ['organizations', 'programs', 'targets', 'submissions'],
  first: { organizations: 1, programs: 1, targets: 1, submissions: 230 },
  // No incremental reads: every stream is read whole again, with the new
  // submission.
  second: { organizations: 1, programs: 1, targets: 1, submissions: 231 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/submissions' && r.query.get('page[offset]') === '200'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.submissions'), 231);
    const [s] = await warehouse("SELECT state, severity::INT AS v, program_id AS p, assignee_id AS a, last_transitioned_to_resolved_at IS NOT NULL AS r FROM raw.submissions WHERE id = 'sub-5'");
    assert.deepEqual({ ...s }, { state: 'resolved', v: 1, p: 'prog-1', a: null, r: true });
    const [p] = await warehouse("SELECT code, organization_id AS o FROM raw.programs WHERE id = 'prog-1'");
    assert.deepEqual({ ...p }, { code: 'acme-bbp', o: 'org-1' });
  },
});
