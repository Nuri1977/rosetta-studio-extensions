'use strict';
// End to end against recorded Testmo answers (tests/recorded/testmoApi.js,
// sample data written by hand in the shape of Testmo's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a renamed run and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTestmoApi, ORIGIN } = require('./recorded/testmoApi');
const connector = require('../main');

const api = createTestmoApi();

runRecordedApiSuite({
  name: 'Testmo',
  type: 'source-testmo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { account: 'https://Acme.testmo.net/projects', token: ` ${api.token} ` },
  badConfig: { account: 'acme', token: 'wrong' },
  badMessage: /Testmo refused the API token \(Unauthenticated\.\)/,
  streams: ['projects', 'runs', 'automation_runs', 'milestones'],
  first: { projects: 2, runs: 4, automation_runs: 131, milestones: 2 },
  second: { projects: 2, runs: 4, automation_runs: 131, milestones: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/projects/1/automation/runs' && r.query.get('page') === '2'), 'follows pages');
    const [r] = await warehouse('SELECT project_id AS p, failure_count AS f, json_array_length(tags) AS t FROM raw.automation_runs WHERE id = 1010');
    assert.deepEqual({ ...r }, { p: 1n, f: 2n, t: 1n });
    assert.equal(await n('SELECT count(*) AS n FROM raw.automation_runs WHERE status = 3'), 13);
    assert.equal(await n("SELECT count(*) AS n FROM raw.runs WHERE name = 'Regression renamed' AND project_id = 2"), 1);
  },
});
