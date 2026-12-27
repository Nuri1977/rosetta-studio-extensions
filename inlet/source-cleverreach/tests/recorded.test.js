'use strict';
// End to end against recorded CleverReach answers
// (tests/recorded/cleverreachApi.js, sample data written by hand in the shape
// of the CleverReach REST API v3 documentation, not captured from a real
// account): an access token from client credentials, check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then one new receiver and an edited one and a second full sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCleverReachApi, ORIGIN } = require('./recorded/cleverreachApi');
const connector = require('../main');

const api = createCleverReachApi();

runRecordedApiSuite({
  name: 'CleverReach',
  type: 'source-cleverreach',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { client_id: ` ${api.clientId} `, client_secret: api.clientSecret, group_ids: '' },
  badConfig: { client_id: api.clientId, client_secret: 'wrong' },
  badMessage: /CleverReach refused the app \(The client credentials are invalid\)/,
  streams: ['groups', 'receivers', 'forms', 'blacklist'],
  first: { groups: 2, receivers: 2390, forms: 1, blacklist: 2 },
  second: { groups: 2, receivers: 2391, forms: 1, blacklist: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/groups/11/receivers' && r.query.get('page') === '2'), 'reads page 2 of a big group');
    assert.equal(await n("SELECT count(*) AS n FROM raw.receivers WHERE email = 'changed@example.org'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.receivers WHERE group_id = 12'), 41);
    const [g] = await warehouse("SELECT name AS g FROM raw.groups WHERE id = 12");
    assert.deepEqual({ ...g }, { g: 'Beta testers' });
  },
});
