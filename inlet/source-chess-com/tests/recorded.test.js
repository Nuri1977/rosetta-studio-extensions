'use strict';
// End to end against recorded Chess.com answers (tests/recorded/chessApi.js,
// sample data written by hand in the shape of the Published-Data API
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new month and a second sync that reads only the months
// from the saved game on. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createChessApi, ORIGIN } = require('./recorded/chessApi');
const connector = require('../main');

const api = createChessApi();

runRecordedApiSuite({
  name: 'Chess.com',
  type: 'source-chess-com',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { usernames: 'Alice, bob', start_date: '2026-10-01' },
  badConfig: { usernames: 'nobody' },
  badMessage: /not found/,
  streams: ['players', 'stats', 'game_archives', 'games'],
  first: { players: 2, stats: 6, game_archives: 6, games: 8 },
  second: { players: 2, stats: 6, game_archives: 8, games: 8 },
  after: async ({ warehouse, requests }) => {
    assert.ok(!requests.some((r) => r.path === '/pub/player/alice/games/2026/09'), 'skips months before the start');
    assert.equal(requests.filter((r) => r.path === '/pub/player/alice/games/2026/10').length, 1, 'reads a month before the saved game once only');
    const [h] = await warehouse("SELECT count(*)::INT AS n, max(end_time)::VARCHAR AS t FROM raw.games WHERE archive_username = 'alice'");
    assert.deepEqual({ ...h }, { n: 7, t: '2026-12-12 00:00:00+00' });
    const [p] = await warehouse("SELECT player_id, title, country, joined::VARCHAR AS j FROM raw.players WHERE username = 'alice'");
    assert.deepEqual({ ...p }, { player_id: 1001n, title: 'GM', country: 'US', j: '2011-03-13 07:06:40+00' });
    const [s] = await warehouse("SELECT last_rating, wins, other FROM raw.stats WHERE username = 'bob' AND rules = 'tactics'");
    assert.deepEqual({ last_rating: s.last_rating, wins: s.wins, other: JSON.parse(s.other).highest.rating }, { last_rating: null, wins: null, other: 3000 });
  },
});
