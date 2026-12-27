'use strict';
// End to end against recorded Livestorm answers (tests/recorded/livestormApi.js,
// sample data written by hand in the shape of Livestorm's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new session and a renamed event and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLivestormApi, ORIGIN } = require('./recorded/livestormApi');
const connector = require('../main');

const api = createLivestormApi();

runRecordedApiSuite({
  name: 'Livestorm',
  type: 'source-livestorm',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Livestorm refused the API token \(Unauthorized\)/,
  streams: ['events', 'sessions', 'users'],
  first: { events: 14, sessions: 205, users: 2 },
  second: { events: 14, sessions: 206, users: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/sessions' && r.query.get('page[number]') === '2'), 'pages through the sessions from page 0');
    const [e] = await warehouse("SELECT title AS t, sessions_count::INT AS s, strftime(created_at, '%Y-%m-%d') AS d FROM raw.events WHERE id = 'ev-2'");
    assert.deepEqual({ ...e }, { t: 'Webinar 2, renamed', s: 15, d: '2026-01-03' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.sessions WHERE status = 'upcoming'"), 6);
    assert.equal(await n('SELECT count(*) AS n FROM raw.events WHERE published_at IS NULL'), 3);
  },
});
