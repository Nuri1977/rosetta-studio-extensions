'use strict';
// End to end against recorded PeerTube answers (tests/recorded/peertubeApi.js,
// sample data written by hand in the shape of PeerTube's API documentation,
// not captured from a real instance): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new video with a comment and more views, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPeerTubeApi, ORIGIN } = require('./recorded/peertubeApi');
const connector = require('../main');

const api = createPeerTubeApi();
const all = { videos: 105, video_channels: 2, playlists: 1, comments: 6 };

runRecordedApiSuite({
  name: 'PeerTube',
  type: 'source-peertube',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { server_url: `${ORIGIN}/`, account: ' ana ' },
  badConfig: { server_url: ORIGIN, account: 'nobody' },
  badMessage: /PeerTube has no account named nobody \(Account not found\)/,
  streams: Object.keys(all),
  first: all,
  // Every stream is read whole again.
  second: { ...all, videos: 106, comments: 7 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/accounts/ana/videos' && r.query.get('start') === '100'));
    const [v] = await warehouse('SELECT views, channel_name, category FROM raw.videos WHERE id = 1');
    assert.deepEqual({ ...v, views: Number(v.views) }, { views: 999, channel_name: 'ana_ch2', category: 'Science & Technology' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.comments WHERE video_uuid LIKE '%000000000106'"), 1);
  },
});
