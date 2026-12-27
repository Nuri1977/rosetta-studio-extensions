'use strict';
// End to end against recorded authentik answers (tests/recorded/authentikApi.js,
// sample data written by hand in the shape of the authentik API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then two new
// events and a user switched on, and an incremental sync that reads only the
// first page of events.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAuthentikApi, ORIGIN } = require('./recorded/authentikApi');
const connector = require('../main');

const api = createAuthentikApi();

runRecordedApiSuite({
  name: 'authentik',
  type: 'source-authentik',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/v3/ `, api_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, api_token: 'wrong' },
  badMessage: /authentik refused the API token \(Token invalid\/expired\)/,
  streams: ['users', 'groups', 'applications', 'providers', 'events'],
  first: { users: 2, groups: 1, applications: 1, providers: 1, events: 150 },
  // Events: the two new ones and the newest already read (read again at the
  // cursor); the rest is read whole.
  second: { users: 2, groups: 1, applications: 1, providers: 1, events: 3 },
  after: async ({ n, warehouse, requests }) => {
    const pages = requests.filter((r) => r.path === '/api/v3/events/events/').map((r) => r.query.get('page'));
    assert.deepEqual(pages, ['1', '2', '1']);
    assert.equal(await n('SELECT count(*) AS n FROM raw.events'), 152);
    assert.equal(await n("SELECT count(*) AS n FROM raw.events WHERE action = 'logout' AND username = 'mira'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE is_active'), 2);
    const [g] = await warehouse('SELECT num_pk::INTEGER AS k, users::VARCHAR AS u FROM raw.groups');
    assert.deepEqual({ ...g }, { k: 1001, u: '[1]' });
    const cols = (await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'users'")).map((x) => x.c);
    assert.ok(!cols.includes('attributes'));
  },
});
