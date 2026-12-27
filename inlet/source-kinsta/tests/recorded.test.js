'use strict';
// End to end against recorded Kinsta answers (tests/recorded/kinstaApi.js,
// sample data written by hand in the shape of Kinsta's API reference, not
// captured from a real company): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a suspended and a new application, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKinstaApi, ORIGIN } = require('./recorded/kinstaApi');
const connector = require('../main');

const api = createKinstaApi();

runRecordedApiSuite({
  name: 'Kinsta',
  type: 'source-kinsta',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, company_id: ` ${api.company} ` },
  badConfig: { api_key: 'wrong', company_id: api.company },
  badMessage: /Kinsta refused the API key \(No or invalid API key provided to the request\)/,
  streams: ['sites', 'environments', 'applications', 'databases', 'company_users'],
  first: { sites: 2, environments: 3, applications: 105, databases: 1, company_users: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { sites: 2, environments: 3, applications: 106, databases: 1, company_users: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/applications' && r.query.get('offset') === '100' && r.query.get('limit') === '100'));
    const [e] = await warehouse("SELECT site_id AS s, primary_domain AS d, php_version AS p FROM raw.environments WHERE id = 'site-1-env-2'");
    assert.deepEqual(e, { s: 'site-1', d: 'staging-site-1.example.com', p: 'php8.2' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.applications WHERE status = 'suspended'"), 11);
    const [u] = await warehouse('SELECT id, email FROM raw.company_users');
    assert.deepEqual(u, { id: 'u-1', email: 'owner@example.com' });
  },
});
