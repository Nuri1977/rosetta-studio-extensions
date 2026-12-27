'use strict';
// End to end against recorded Qase answers (tests/recorded/qaseApi.js,
// sample data written by hand in the shape of Qase's API documentation, not
// captured from a real workspace): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new result and a renamed case and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createQaseApi, ORIGIN } = require('./recorded/qaseApi');
const connector = require('../main');

const api = createQaseApi();

runRecordedApiSuite({
  name: 'Qase',
  type: 'source-qase',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} `, start_date: '2026-01-01' },
  badConfig: { token: 'wrong' },
  badMessage: /Qase refused the API token \(Unauthenticated\)/,
  streams: ['projects', 'cases', 'suites', 'runs', 'results', 'defects', 'milestones'],
  first: { projects: 2, cases: 6, suites: 2, runs: 4, results: 155, defects: 2, milestones: 2 },
  second: { projects: 2, cases: 6, suites: 2, runs: 4, results: 2, defects: 2, milestones: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/result/DEMO' && r.query.get('offset') === '100'), 'follows offset');
    const [c] = await warehouse("SELECT project_code AS p, json_array_length(cases.tags) AS t, passed FROM raw.cases JOIN raw.runs USING (project_code) WHERE cases.id = 1 AND runs.id = 1 AND project_code = 'DEMO'");
    assert.deepEqual({ ...c }, { p: 'DEMO', t: 1n, passed: 2n });
    assert.equal(await n("SELECT count(*) AS n FROM raw.cases WHERE title = 'Case renamed' AND project_code = 'WEB'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.results WHERE status = 'failed'"), 32);
  },
});
