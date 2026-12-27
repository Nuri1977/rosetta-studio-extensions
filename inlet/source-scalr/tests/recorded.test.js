'use strict';
// End to end against recorded Scalr answers (tests/recorded/scalrApi.js,
// sample data written by hand in the shape of Scalr's API v3 reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new run and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createScalrApi, ORIGIN } = require('./recorded/scalrApi');
const connector = require('../main');

const api = createScalrApi();

runRecordedApiSuite({
  name: 'Scalr',
  type: 'source-scalr',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { account: ' https://ACME.scalr.io/ ', api_token: ` ${api.key} ` },
  badConfig: { account: 'acme', api_token: 'wrong' },
  badMessage: /Scalr refused the API token \(Invalid or expired token\)/,
  streams: ['environments', 'workspaces', 'runs', 'tags'],
  first: { environments: 2, workspaces: 104, runs: 3, tags: 1 },
  // No incremental reads: every stream is read whole again, with the new run.
  second: { environments: 2, workspaces: 104, runs: 4, tags: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/iacp/v3/workspaces' && r.query.get('page[number]') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.runs'), 4);
    const [w] = await warehouse("SELECT name, iac_platform AS p, environment_id AS e, current_run_id AS r, json_extract_string(vcs_repo, '$.branch') AS b FROM raw.workspaces WHERE id = 'ws-1'");
    assert.deepEqual({ ...w }, { name: 'stack-1', p: 'terraform', e: 'env-prod', r: 'run-1', b: 'main' });
    const [r] = await warehouse("SELECT status, workspace_id AS w, error_message AS m FROM raw.runs WHERE id = 'run-2'");
    assert.deepEqual({ ...r }, { status: 'errored', w: 'ws-2', m: 'Plan failed' });
  },
});
