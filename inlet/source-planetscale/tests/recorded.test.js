'use strict';
// End to end against recorded PlanetScale answers
// (tests/recorded/planetscaleApi.js, sample data written by hand in the shape
// of PlanetScale's API documentation, not captured from a real account):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new database and deploy request,
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPlanetscaleApi, ORIGIN } = require('./recorded/planetscaleApi');
const connector = require('../main');

const api = createPlanetscaleApi();
const config = { token_id: api.id, token: ` ${api.token} `, organization: api.org };

runRecordedApiSuite({
  name: 'PlanetScale',
  type: 'source-planetscale',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config,
  badConfig: { ...config, token: 'wrong' },
  badMessage: /PlanetScale refused the service token \(The access token is invalid\)/,
  streams: ['organizations', 'databases', 'branches', 'deploy_requests', 'backups'],
  first: { organizations: 1, databases: 105, branches: 106, deploy_requests: 1, backups: 106 },
  // No changed-since filter, so every stream is read whole again.
  second: { organizations: 1, databases: 106, branches: 107, deploy_requests: 2, backups: 107 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/organizations/acme/databases' && r.query.get('page') === '2' && r.query.get('per_page') === '100'));
    const [d] = await warehouse("SELECT database_name, branch, actor FROM raw.deploy_requests WHERE id = 'dr-app-1-1'");
    assert.deepEqual(d, { database_name: 'app-1', branch: 'dev', actor: 'Dana Lee' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.backups WHERE database_name = 'app-1' AND branch = 'dev'"), 1);
  },
});
