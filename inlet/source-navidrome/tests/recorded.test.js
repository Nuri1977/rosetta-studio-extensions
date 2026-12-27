'use strict';
// End to end against recorded Navidrome answers
// (tests/recorded/navidromeApi.js, sample data written by hand in the shape of
// the Subsonic API documentation, not captured from a real server): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// busy answer on the way), then a new album and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNavidromeApi, ORIGIN } = require('./recorded/navidromeApi');
const connector = require('../main');

const api = createNavidromeApi();

runRecordedApiSuite({
  name: 'Navidrome',
  type: 'source-navidrome',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/rest/`, username: ` ${api.user} `, password: api.password },
  badConfig: { url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /Navidrome refused the username and password/,
  streams: ['artists', 'albums', 'songs', 'playlists', 'genres'],
  first: { artists: 2, albums: 2, songs: 3, playlists: 1, genres: 1 },
  // Every stream is read whole each time.
  second: { artists: 2, albums: 3, songs: 4, playlists: 1, genres: 1 },
  after: async ({ warehouse }) => {
    const [s] = await warehouse("SELECT s.title, a.name AS album, s.bit_rate::INTEGER AS br FROM raw.songs s JOIN raw.albums a ON a.id = s.album_id WHERE s.id = 'so4'");
    assert.deepEqual(s, { title: 'Track 4', album: 'Second Wind', br: 900 });
    const [g] = await warehouse('SELECT song_count::INTEGER AS n FROM raw.genres');
    assert.deepEqual(g, { n: 4 });
  },
});
