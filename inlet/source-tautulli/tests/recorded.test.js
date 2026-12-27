'use strict';
// End to end against recorded Tautulli answers (tests/recorded/tautulliApi.js,
// sample data written by hand in the shape of Tautulli's API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// play and a newly added movie, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTautulliApi, ORIGIN } = require('./recorded/tautulliApi');
const connector = require('../main');

const api = createTautulliApi();

runRecordedApiSuite({
  name: 'Tautulli',
  type: 'source-tautulli',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Tautulli refused the API key \(Invalid apikey\)/,
  streams: ['history', 'users', 'libraries', 'recently_added'],
  first: { history: 101, users: 2, libraries: 2, recently_added: 1 },
  // History asks from the day before the saved date and drops what it already
  // has; the rest is read whole.
  second: { history: 2, users: 2, libraries: 2, recently_added: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('cmd') === 'get_history' && r.query.get('start') === '100'));
    assert.ok(requests.some((r) => r.query.get('cmd') === 'get_history' && r.query.get('after') === '2026-10-04'));
    const [h] = await warehouse("SELECT rating_key::INTEGER AS rk, live, strftime(date AT TIME ZONE 'UTC', '%Y-%m-%d %H:%M') AS d FROM raw.history WHERE id = 3");
    assert.deepEqual(h, { rk: 4003, live: false, d: '2026-10-01 11:00' });
    const [u] = await warehouse('SELECT username, is_admin, shared_libraries FROM raw.users WHERE user_id = 101');
    assert.deepEqual({ ...u, shared_libraries: JSON.parse(u.shared_libraries) }, { username: 'friend', is_admin: false, shared_libraries: ['1'] });
  },
});
