'use strict';
// End to end against recorded Tailscale answers (tests/recorded/tailscaleApi.js,
// sample data written by hand in the shape of Tailscale's API documentation,
// not captured from a real tailnet): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a renamed device and a new user, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTailscaleApi, ORIGIN } = require('./recorded/tailscaleApi');
const connector = require('../main');

const api = createTailscaleApi();

runRecordedApiSuite({
  name: 'Tailscale',
  type: 'source-tailscale',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, tailnet: ' ' },
  badConfig: { api_token: 'tskey-api-wrong' },
  badMessage: /Tailscale refused the access token \(API token invalid\)/,
  streams: ['devices', 'users', 'keys', 'webhooks'],
  first: { devices: 5, users: 2, keys: 2, webhooks: 1 },
  // Every stream is read whole again.
  second: { devices: 5, users: 3, keys: 2, webhooks: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/tailnet/-/users' && r.query.get('type') === 'all'));
    const [d] = await warehouse("SELECT hostname, node_id, key_expiry_disabled, advertised_routes FROM raw.devices WHERE id = '90004'");
    assert.equal(d.node_id, 'nAbc4CNTRL');
    assert.equal(d.key_expiry_disabled, true);
    assert.match(String(d.advertised_routes), /10\.0\.0\.0\/24/);
    assert.equal(await n("SELECT count(*) AS n FROM raw.devices WHERE hostname = 'renamed'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.keys WHERE revoked IS NOT NULL'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.users'), 3);
  },
});
