'use strict';
// End to end against recorded Koyeb answers (tests/recorded/koyebApi.js,
// sample data written by hand in the shape of Koyeb's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// deployment and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKoyebApi, ORIGIN } = require('./recorded/koyebApi');
const connector = require('../main');

const api = createKoyebApi();

runRecordedApiSuite({
  name: 'Koyeb',
  type: 'source-koyeb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Koyeb refused the API token \(Invalid credentials\)/,
  streams: ['apps', 'services', 'deployments', 'instances', 'domains', 'secrets'],
  first: { apps: 2, services: 1, deployments: 120, instances: 1, domains: 1, secrets: 1 },
  second: { apps: 2, services: 1, deployments: 121, instances: 1, domains: 1, secrets: 1 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/deployments' && r.query.get('offset') === '100'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.deployments WHERE service_id = 's1' AND json_extract_string(definition, '$.type') = 'WEB'"), 121);
  },
});
