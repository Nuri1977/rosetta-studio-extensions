'use strict';
// End to end against recorded Raisely answers (tests/recorded/raiselyApi.js,
// sample data written by hand in the shape of Raisely's API documentation,
// not captured from a real organisation): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new donation and a renamed user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRaiselyApi, ORIGIN } = require('./recorded/raiselyApi');
const connector = require('../main');

const api = createRaiselyApi();

runRecordedApiSuite({
  name: 'Raisely',
  type: 'source-raisely',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Raisely refused the API key \(Invalid authorization token\)/,
  streams: ['campaigns', 'donations', 'profiles', 'users'],
  first: { campaigns: 1, donations: 230, profiles: 12, users: 3 },
  second: { campaigns: 1, donations: 231, profiles: 12, users: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/donations' && r.query.get('offset') === '200'), 'follows nextUrl');
    const [d] = await warehouse("SELECT profile_uuid AS p, total AS t, anonymous AS a FROM raw.donations WHERE uuid = 'd-4'");
    assert.deepEqual({ ...d }, { p: 'p-4', t: 2575n, a: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE last_name = 'Renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.profiles WHERE parent_uuid = 'p-0'"), 11);
  },
});
