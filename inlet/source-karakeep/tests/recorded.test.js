'use strict';
// End to end against recorded Karakeep answers (tests/recorded/karakeepApi.js,
// sample data written by hand in the shape of the Karakeep API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new bookmark and highlight, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKarakeepApi, ORIGIN } = require('./recorded/karakeepApi');
const connector = require('../main');

const api = createKarakeepApi();

runRecordedApiSuite({
  name: 'Karakeep',
  type: 'source-karakeep',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Karakeep refused the API key \(Unauthorized\)/,
  streams: ['bookmarks', 'lists', 'tags', 'highlights'],
  first: { bookmarks: 101, lists: 1, tags: 1, highlights: 1 },
  second: { bookmarks: 102, lists: 1, tags: 1, highlights: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/bookmarks' && r.query.get('cursor') === '100'));
    const [b] = await warehouse("SELECT url, content_title, favourited, tags->>'$[0].name' AS tag FROM raw.bookmarks WHERE id = 'bm001'");
    assert.deepEqual(b, { url: 'https://example.org/post/1', content_title: 'Post 1', favourited: true, tag: 'reading' });
    const [t] = await warehouse('SELECT num_bookmarks::INTEGER AS n FROM raw.tags');
    assert.deepEqual(t, { n: 102 });
  },
});
