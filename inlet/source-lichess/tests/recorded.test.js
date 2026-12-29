'use strict';
// End to end against recorded Lichess answers (tests/recorded/lichessApi.js,
// sample data written by hand in the shape of the Lichess API documentation,
// not captured from the real API): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then two new games and a second sync from the saved game.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLichessApi, ORIGIN } = require('./recorded/lichessApi');
const connector = require('../main');

const api = createLichessApi();

runRecordedApiSuite({
  name: 'Lichess',
  type: 'source-lichess',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { usernames: 'Alice, bob', start_date: '2026-12-01' },
  badConfig: { usernames: 'nobody' },
  badMessage: /Not found/,
  streams: ['users', 'rating_history', 'games'],
  first: { users: 2, rating_history: 6, games: 6 },
  second: { users: 2, rating_history: 6, games: 6 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/games/user/alice' && r.query.get('since') === String(Date.UTC(2026, 11, 22, 18))), 'goes on from the saved game');
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(created_at)::VARCHAR AS t, count(*) FILTER (WHERE winner IS NULL)::INT AS d FROM raw.games WHERE player = 'alice'");
    assert.deepEqual({ ...h }, { n: 5, t: '2026-12-24 18:00:00+00', d: 1 });
    const [u] = await warehouse("SELECT title, flag, wins FROM raw.users WHERE id = 'alice'");
    assert.deepEqual({ ...u }, { title: 'FM', flag: 'NO', wins: 300n });
    const [r] = await warehouse("SELECT date::VARCHAR AS d, rating FROM raw.rating_history WHERE username = 'bob' AND perf = 'Blitz' ORDER BY date LIMIT 1");
    assert.deepEqual({ ...r }, { d: '2026-11-30', rating: 2100n });
  },
});
