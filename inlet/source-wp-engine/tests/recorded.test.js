'use strict';
// End to end against recorded WP Engine answers
// (tests/recorded/wpEngineApi.js, sample data written by hand in the shape of
// WP Engine's API documentation, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one rate
// limit answer on the way), then a new install and user, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWpEngineApi, ORIGIN } = require('./recorded/wpEngineApi');
const connector = require('../main');

const api = createWpEngineApi();
const config = { username: api.user, password: ` ${api.pass} ` };

runRecordedApiSuite({
  name: 'WP Engine',
  type: 'source-wp-engine',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config,
  badConfig: { ...config, password: 'wrong' },
  badMessage: /WP Engine refused the API credentials \(Bad Credentials\)/,
  streams: ['accounts', 'sites', 'installs', 'account_users', 'domains'],
  first: { accounts: 1, sites: 2, installs: 105, account_users: 2, domains: 106 },
  // No changed-since filter, so every stream is read whole again.
  second: { accounts: 1, sites: 2, installs: 106, account_users: 3, domains: 107 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/installs' && r.query.get('offset') === '100'));
    const [i] = await warehouse("SELECT site_id, environment FROM raw.installs WHERE id = 'in-003'");
    assert.deepEqual(i, { site_id: 'site-1', environment: 'staging' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.domains WHERE install_id = 'in-001'"), 2);
  },
});
