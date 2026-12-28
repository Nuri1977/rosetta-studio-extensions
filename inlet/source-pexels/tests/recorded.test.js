'use strict';
// End to end against recorded Pexels answers (tests/recorded/pexelsApi.js,
// sample data written by hand in the shape of the Pexels API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new curated photo and a second sync (every stream is a full refresh).
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPexelsApi, ORIGIN } = require('./recorded/pexelsApi');
const connector = require('../main');

const api = createPexelsApi();

runRecordedApiSuite({
  name: 'Pexels',
  type: 'source-pexels',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, search_query: ' ocean ' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Pexels refused the API key \(Unauthorized\)/,
  streams: ['curated_photos', 'search_photos', 'popular_videos', 'featured_collections', 'my_collections'],
  first: { curated_photos: 170, search_photos: 95, popular_videos: 30, featured_collections: 12, my_collections: 3 },
  second: { curated_photos: 171, search_photos: 95, popular_videos: 30, featured_collections: 12, my_collections: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/curated' && r.query.get('page') === '3' && r.query.get('per_page') === '80'), 'follows next_page links');
    assert.equal(await n('SELECT count(*) AS n FROM raw.curated_photos'), 171);
    const [p] = await warehouse('SELECT photographer_id, src_medium FROM raw.search_photos WHERE id = 5003');
    assert.deepEqual({ ...p }, { photographer_id: 1005n, src_medium: 'https://images.pexels.com/photos/5003/sample.jpeg?h=350' });
    const [v] = await warehouse('SELECT user_name, video_files FROM raw.popular_videos WHERE id = 9002');
    assert.equal(v.user_name, 'Filmer 2');
    assert.deepEqual(JSON.parse(v.video_files), ['https://videos.pexels.com/2/hd.mp4']);
  },
});
