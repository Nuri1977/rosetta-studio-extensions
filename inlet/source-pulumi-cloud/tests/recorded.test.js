'use strict';
// End to end against recorded Pulumi Cloud answers (tests/recorded/pulumiApi.js,
// sample data written by hand in the shape of Pulumi's Cloud REST API
// reference, not captured from a real organization): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new stack with one update and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPulumiApi, ORIGIN } = require('./recorded/pulumiApi');
const connector = require('../main');

const api = createPulumiApi();

runRecordedApiSuite({
  name: 'Pulumi Cloud',
  type: 'source-pulumi-cloud',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { organization: ` https://app.pulumi.com/${api.org}/ `, access_token: ` ${api.key} ` },
  badConfig: { organization: api.org, access_token: 'wrong' },
  badMessage: /Pulumi Cloud refused the access token \(Unauthorized/,
  streams: ['stacks', 'stack_updates', 'members', 'teams'],
  first: { stacks: 3, stack_updates: 123, members: 2, teams: 1 },
  // No incremental reads: every stream is read whole again, with the new stack.
  second: { stacks: 4, stack_updates: 124, members: 2, teams: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/stacks/acme/network/prod/updates' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/api/user/stacks' && r.query.get('continuationToken') === 'ct-2'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.stack_updates WHERE project_name = 'network' AND stack_name = 'prod'"), 120);
    const [u] = await warehouse("SELECT result, kind, requested_by AS r, json_extract_string(resource_changes, '$.create') AS c FROM raw.stack_updates WHERE stack_name = 'prod' AND project_name = 'network' AND version = 2");
    assert.deepEqual({ ...u }, { result: 'failed', kind: 'update', r: 'jo-example', c: '1' });
    const [m] = await warehouse("SELECT role, email FROM raw.members WHERE github_login = 'sam-example'");
    assert.deepEqual({ ...m }, { role: 'member', email: 'sam@acme.example' });
  },
});
