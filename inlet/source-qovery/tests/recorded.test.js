'use strict';
// End to end against recorded Qovery answers (tests/recorded/qoveryApi.js,
// sample data written by hand in the shape of Qovery's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and a scaled application and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createQoveryApi, ORIGIN } = require('./recorded/qoveryApi');
const connector = require('../main');

const api = createQoveryApi();

runRecordedApiSuite({
  name: 'Qovery',
  type: 'source-qovery',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Qovery refused the API token \(Invalid API token\)/,
  streams: ['organizations', 'projects', 'environments', 'applications'],
  first: { organizations: 2, projects: 3, environments: 5, applications: 6 },
  second: { organizations: 2, projects: 3, environments: 5, applications: 7 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/environment/e-3/application'), 'reads the applications of each environment');
    const [a] = await warehouse('SELECT max_running_instances::INT AS m, git_branch AS b, environment_id AS e, git_provider AS g FROM raw.applications WHERE id = \'a-1\'');
    assert.deepEqual({ ...a }, { m: 6, b: 'main', e: 'e-1', g: 'GITHUB' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.environments WHERE mode = 'PRODUCTION'"), 2);
    assert.equal(await n("SELECT count(*) AS n FROM raw.projects WHERE organization_id = 'o-1'"), 2);
  },
});
