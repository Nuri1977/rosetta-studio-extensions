'use strict';
// End to end against recorded Brightcove answers
// (tests/recorded/brightcoveApi.js, sample data written by hand in the shape
// of Brightcove's API documentation, not captured from a real account):
// sign-in with client credentials, check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new video and a new day of analytics, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBrightcoveApi, OAUTH, CMS, PLAYERS, ANALYTICS } = require('./recorded/brightcoveApi');
const connector = require('../main');

const api = createBrightcoveApi();

runRecordedApiSuite({
  name: 'Brightcove',
  type: 'source-brightcove',
  connector,
  api: { origins: { [OAUTH]: api.handler, [CMS]: api.handler, [PLAYERS]: api.handler, [ANALYTICS]: api.handler }, advance: api.advance },
  config: { account_id: ` ${api.account} `, client_id: api.id, client_secret: api.secret, start_date: api.start },
  badConfig: { account_id: api.account, client_id: api.id, client_secret: 'wrong' },
  badMessage: /Brightcove refused the credentials/,
  streams: ['videos', 'playlists', 'folders', 'players', 'video_analytics_daily'],
  first: { videos: 340, playlists: 12, folders: 2, players: 2, video_analytics_daily: 1600 },
  second: { videos: 341, playlists: 12, folders: 2, players: 2, video_analytics_daily: 200 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/videos') && r.query.get('offset') === '300'), 'pages videos with offset');
    assert.ok(requests.some((r) => r.path === '/v1/data' && r.query.get('offset') === '1000'), 'pages analytics with offset');
    assert.equal(await n('SELECT count(*) AS n FROM raw.video_analytics_daily'), 1640);
    const [p] = await warehouse("SELECT published_version, embed_count FROM raw.players WHERE id = 'aBcD123'");
    assert.deepEqual({ ...p }, { published_version: '7.13.1', embed_count: 2n });
  },
});
