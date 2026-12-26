'use strict';
// End to end against recorded SproutVideo answers (tests/recorded/sproutvideoApi.js,
// sample data written by hand in the shape of the SproutVideo API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then a
// new video and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSproutvideoApi, ORIGIN } = require('./recorded/sproutvideoApi');
const connector = require('../main');

const api = createSproutvideoApi();

runRecordedApiSuite({
  name: 'SproutVideo',
  type: 'source-sproutvideo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /SproutVideo refused the API key \(Invalid API key\)/,
  streams: ['videos', 'playlists', 'tags'],
  first: { videos: 215, playlists: 1, tags: 1 },
  // Every stream is read whole again, with the new video.
  second: { videos: 216, playlists: 1, tags: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/videos' && r.query.get('page') === '3'));
    assert.ok(!requests.some((r) => r.path === '/v1/videos' && r.query.get('page') === '4'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.videos WHERE state = 'processing'"), 11);
    const [r] = await warehouse("SELECT title AS t, strftime(created_at::TIMESTAMPTZ AT TIME ZONE 'UTC', '%H:%M') AS h FROM raw.playlists");
    assert.deepEqual({ ...r }, { t: 'Onboarding', h: '15:00' });
  },
});
