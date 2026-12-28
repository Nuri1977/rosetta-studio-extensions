'use strict';
// End to end against recorded Semgrep answers (tests/recorded/semgrepApi.js,
// sample data written by hand in the shape of Semgrep's API reference, not
// captured from a real organization): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// new findings and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSemgrepApi, ORIGIN } = require('./recorded/semgrepApi');
const connector = require('../main');

const api = createSemgrepApi();

runRecordedApiSuite({
  name: 'Semgrep',
  type: 'source-semgrep',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} `, deployment_slug: ' Acme ' },
  badConfig: { api_token: 'wrong', deployment_slug: 'acme' },
  badMessage: /Semgrep refused the API token \(Invalid API token\)/,
  streams: ['deployments', 'projects', 'code_findings', 'supply_chain_findings'],
  first: { deployments: 1, projects: 3, code_findings: 2150, supply_chain_findings: 40 },
  // Findings start again from the saved relevant_since: the last one again, and the new one.
  second: { deployments: 1, projects: 3, code_findings: 2, supply_chain_findings: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/findings') && r.query.get('page') === '2'), 'reads every page');
    const [f] = await warehouse("SELECT rule_name AS r, file_path AS p, line AS l, repository_name AS repo FROM raw.code_findings WHERE id = 10001");
    assert.deepEqual({ ...f }, { r: 'python.lang.security.eval', p: 'src/f1.py', l: 11n, repo: 'acme/repo-2' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.supply_chain_findings WHERE reachability = 'reachable'"), 20);
    assert.equal(await n('SELECT count(*) AS n FROM raw.code_findings'), 2151);
  },
});
