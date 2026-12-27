'use strict';
// End to end against recorded HCP Terraform answers (tests/recorded/terraformApi.js,
// sample data written by hand in the shape of HashiCorp's API documentation,
// not captured from a real organization): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a renamed workspace and a new team, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTerraformApi, ORIGIN } = require('./recorded/terraformApi');
const connector = require('../main');

const api = createTerraformApi();

runRecordedApiSuite({
  name: 'HCP Terraform',
  type: 'source-hcp-terraform',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, organization: ' acme ' },
  badConfig: { api_token: 'wrong', organization: 'acme' },
  badMessage: /HCP Terraform refused the API token \(unauthorized\)/,
  streams: ['workspaces', 'runs', 'projects', 'teams', 'organization_memberships', 'agent_pools'],
  first: { workspaces: 105, runs: 4, projects: 1, teams: 1, organization_memberships: 2, agent_pools: 1 },
  // Every stream is a full refresh, so the second sync reads all again.
  second: { workspaces: 105, runs: 4, projects: 1, teams: 2, organization_memberships: 2, agent_pools: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/organizations/acme/workspaces' && r.query.get('page[number]') === '2'));
    const [w] = await warehouse("SELECT vcs_repo, project_id, current_run_id, auto_apply FROM raw.workspaces WHERE id = 'ws-0'");
    assert.deepEqual(w, { vcs_repo: 'acme/infra-0', project_id: 'prj-1', current_run_id: 'run-0-0', auto_apply: true });
    const [r] = await warehouse("SELECT workspace_id, status, errored_at IS NOT NULL AS errored FROM raw.runs WHERE id = 'run-1-1'");
    assert.deepEqual(r, { workspace_id: 'ws-1', status: 'errored', errored: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.workspaces WHERE name = 'infra-renamed'"), 1);
  },
});
