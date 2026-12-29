'use strict';
// End to end against recorded Last.fm answers (tests/recorded/lastfmApi.js,
// sample data written by hand in the shape of the Last.fm API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new scrobble and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLastfmApi, ORIGIN } = require('./recorded/lastfmApi');
const connector = require('../main');

const api = createLastfmApi();

runRecordedApiSuite({
  name: 'Last.fm',
  type: 'source-lastfm',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, username: 'recorded_listener', period: '7day', start_date: '2025-12-01' },
  badConfig: { api_key: 'wrong', username: 'recorded_listener' },
  badMessage: /Last.fm refused the API key \(Invalid API key/,
  streams: ['recent_tracks', 'loved_tracks', 'top_artists', 'top_tracks', 'user_info'],
  first: { recent_tracks: 530, loved_tracks: 45, top_artists: 20, top_tracks: 250, user_info: 1 },
  second: { recent_tracks: 2, loved_tracks: 45, top_artists: 20, top_tracks: 250, user_info: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('method') === 'user.getrecenttracks' && r.query.get('page') === '3'), 'pages through scrobbles');
    assert.equal(await n("SELECT count(*) AS n FROM raw.recent_tracks WHERE track = 'Playing now'"), 0);
    const [t] = await warehouse("SELECT rank, playcount, artist FROM raw.top_tracks WHERE name = 'Song 3'");
    assert.deepEqual({ ...t }, { rank: 4n, playcount: 297n, artist: 'Band 3' });
    const [u] = await warehouse('SELECT playcount, registered FROM raw.user_info');
    assert.equal(u.playcount, 530n);
  },
});
