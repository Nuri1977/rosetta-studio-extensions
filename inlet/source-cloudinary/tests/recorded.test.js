'use strict';
// End to end against recorded Cloudinary answers
// (tests/recorded/cloudinaryApi.js, sample data written by hand in the shape
// of Cloudinary's Admin API reference, not captured from a real cloud):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new image and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCloudinaryApi, ORIGIN } = require('./recorded/cloudinaryApi');
const connector = require('../main');

const api = createCloudinaryApi();

runRecordedApiSuite({
  name: 'Cloudinary',
  type: 'source-cloudinary',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { cloud_name: ' Demo-Cloud ', api_key: '123456789012345', api_secret: ' cl_recorded_secret ' },
  badConfig: { cloud_name: 'demo-cloud', api_key: '123', api_secret: 'wrong' },
  badMessage: /Cloudinary refused the API key and secret \(Invalid api_key 123\)/,
  streams: ['images', 'videos', 'raw_files', 'folders', 'usage'],
  first: { images: 1100, videos: 2, raw_files: 1, folders: 2, usage: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { images: 1101, videos: 2, raw_files: 1, folders: 2, usage: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1_1/demo-cloud/resources/image' && r.query.get('next_cursor') === 'n1000'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.images'), 1101);
    assert.equal(await n("SELECT count(*) AS n FROM raw.images WHERE json_extract_string(tags, '$[0]') = 'hero'"), 276);
    const [v] = await warehouse("SELECT duration AS d, format AS f FROM raw.videos WHERE public_id = 'site/video_0'");
    assert.deepEqual({ d: Number(v.d), f: v.f }, { d: 12.5, f: 'mp4' });
    const [u] = await warehouse('SELECT plan AS p, storage_bytes::INTEGER AS s, credits_used AS c FROM raw.usage');
    assert.deepEqual({ ...u, c: Number(u.c) }, { p: 'Free', s: 1200000, c: 1.5 });
  },
});
