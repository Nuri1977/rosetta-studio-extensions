'use strict';
// End to end against recorded SpinupWP answers (tests/recorded/spinupwpApi.js,
// sample data written by hand in the shape of SpinupWP's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// site and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSpinupwpApi, ORIGIN } = require('./recorded/spinupwpApi');
const connector = require('../main');

const api = createSpinupwpApi();

runRecordedApiSuite({
  name: 'SpinupWP',
  type: 'source-spinupwp',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /SpinupWP refused the API token \(Unauthenticated\.\)/,
  streams: ['servers', 'sites', 'events'],
  first: { servers: 2, sites: 130, events: 3 },
  // No incremental reads: every stream is read whole again, with the new site.
  second: { servers: 2, sites: 131, events: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/sites' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.sites'), 131);
    const [s] = await warehouse("SELECT server_id::INT AS s, json_extract_string(database, '$.table_prefix') AS p, wp_plugin_updates::INT AS u FROM raw.sites WHERE id = 3");
    assert.deepEqual({ ...s }, { s: 2, p: 'wp_', u: 3 });
    const [e] = await warehouse('SELECT status, output FROM raw.events WHERE id = 3');
    assert.deepEqual({ ...e }, { status: 'failed', output: 'Could not reach the server.' });
  },
});
