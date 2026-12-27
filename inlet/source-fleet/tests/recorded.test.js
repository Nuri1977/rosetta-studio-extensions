'use strict';
// End to end against recorded Fleet answers (tests/recorded/fleetApi.js,
// sample data written by hand in the shape of Fleet's REST API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a host
// gone offline and a new one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFleetApi, ORIGIN } = require('./recorded/fleetApi');
const connector = require('../main');

const api = createFleetApi();

runRecordedApiSuite({
  name: 'Fleet',
  type: 'source-fleet',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/v1/fleet/ `, api_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, api_token: 'wrong' },
  badMessage: /Fleet refused the API token \(Authentication required\)/,
  streams: ['hosts', 'teams', 'users', 'policies', 'queries', 'software'],
  first: { hosts: 130, teams: 1, users: 2, policies: 1, queries: 1, software: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { hosts: 131, teams: 1, users: 2, policies: 1, queries: 1, software: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/fleet/hosts' && r.query.get('page') === '1' && r.query.get('per_page') === '100'));
    const [h] = await warehouse('SELECT status, platform, failing_policies_count::INTEGER AS f FROM raw.hosts WHERE id = 5');
    assert.deepEqual(h, { status: 'online', platform: 'darwin', f: 1 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.hosts WHERE status = 'offline'"), 33);
    assert.equal(await n("SELECT json_array_length(versions) AS n FROM raw.software WHERE id = 1"), 2);
  },
});
