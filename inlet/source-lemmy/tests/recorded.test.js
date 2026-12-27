'use strict';
// End to end against recorded Lemmy answers (tests/recorded/lemmyApi.js,
// sample data written by hand in the shape of Lemmy's API documentation, not
// captured from a real instance): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new post and comment, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLemmyApi, ORIGIN } = require('./recorded/lemmyApi');
const connector = require('../main');

const api = createLemmyApi();

runRecordedApiSuite({
  name: 'Lemmy',
  type: 'source-lemmy',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, listing: 'Local', jwt: ` ${api.key} ` },
  badConfig: { url: ORIGIN, jwt: 'wrong' },
  badMessage: /Lemmy refused the request \(not_logged_in\)/,
  streams: ['communities', 'posts', 'comments'],
  first: { communities: 1, posts: 51, comments: 2 },
  // Posts and comments read newest first back to the saved time (that row again, plus the new one).
  second: { communities: 1, posts: 2, comments: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v3/post/list' && r.query.get('page_cursor') === 'Pid1'));
    const [p] = await warehouse('SELECT name, creator_name, community_name, locked, score::INTEGER AS score FROM raw.posts WHERE id = 3');
    assert.deepEqual(p, { name: 'Post 3', creator_name: 'alice', community_name: 'rust', locked: true, score: 3 });
    const [c] = await warehouse('SELECT COUNT(*)::INTEGER AS n FROM raw.comments');
    assert.equal(c.n, 3);
  },
});
