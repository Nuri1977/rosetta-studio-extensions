'use strict';
// End to end against recorded Bannerbear answers (tests/recorded/bannerbearApi.js,
// sample data written by hand in the shape of Bannerbear's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new collection and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBannerbearApi, ORIGIN } = require('./recorded/bannerbearApi');
const connector = require('../main');

const api = createBannerbearApi();

runRecordedApiSuite({
  name: 'Bannerbear',
  type: 'source-bannerbear',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.token} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Bannerbear refused the API key \(Unauthorized\)/,
  streams: ['templates', 'images', 'videos', 'animated_gifs', 'collections'],
  first: { templates: 2, images: 120, videos: 1, animated_gifs: 1, collections: 0 },
  // No changed-since filter, so every stream is read whole again.
  second: { templates: 2, images: 120, videos: 1, animated_gifs: 1, collections: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/images' && r.query.get('page') === '2'));
    assert.ok(!requests.some((r) => r.path === '/v2/images' && r.query.get('page') === '3'));
    const [i] = await warehouse("SELECT status, metadata, modifications->0->>'text' AS t FROM raw.images WHERE uid = 'img1'");
    assert.deepEqual(i, { status: 'completed', metadata: 'post-42', t: 'Post 1' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.images WHERE status = 'pending'"), 12);
  },
});
