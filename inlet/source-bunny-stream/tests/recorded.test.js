'use strict';
// End to end against recorded Bunny Stream answers
// (tests/recorded/bunnyStreamApi.js, sample data written by hand in the shape
// of bunny.net's Stream API documentation, not captured from a real library):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a finished encode and a new video
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBunnyStreamApi, ORIGIN } = require('./recorded/bunnyStreamApi');
const connector = require('../main');

const api = createBunnyStreamApi();

runRecordedApiSuite({
  name: 'Bunny Stream',
  type: 'source-bunny-stream',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { library_id: ' 12345 ', api_key: ` ${api.key} ` },
  badConfig: { library_id: '12345', api_key: 'wrong' },
  badMessage: /Bunny Stream refused the library API key \(Authorization has been denied/,
  streams: ['videos', 'collections'],
  first: { videos: 250, collections: 2 },
  second: { videos: 251, collections: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/library/12345/videos' && r.query.get('page') === '3'), 'pages with page');
    assert.equal(requests.filter((r) => r.path === '/library/12345/videos' && r.query.get('page') === '4').length, 0, 'stops at the last page');
    const [v] = await warehouse("SELECT status, encode_progress AS p, video_library_id AS l FROM raw.videos WHERE guid = 'v0000250-1111-4222-8333-444455556666'");
    assert.deepEqual({ ...v }, { status: 4n, p: 100n, l: 12345n });
    assert.equal(await n("SELECT count(*) AS n FROM raw.videos WHERE collection_id = 'c0000001-1111-4222-8333-444455556666'"), 126);
  },
});
