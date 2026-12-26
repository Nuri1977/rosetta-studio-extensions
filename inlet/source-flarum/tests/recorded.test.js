'use strict';
// End to end against recorded Flarum answers (tests/recorded/flarumApi.js,
// sample data written by hand in the shape of Flarum's API documentation, not
// captured from a real forum): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// discussion and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFlarumApi, ORIGIN } = require('./recorded/flarumApi');
const connector = require('../main');

const api = createFlarumApi();

runRecordedApiSuite({
  name: 'Flarum',
  type: 'source-flarum',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: `${ORIGIN}/`, api_key: ` ${api.key} `, user_id: ' 1 ' },
  badConfig: { base_url: ORIGIN, api_key: 'wrong', user_id: '1' },
  badMessage: /Flarum refused the key, or its user may not list users \(not_authenticated\)/,
  streams: ['discussions', 'posts', 'users', 'tags'],
  first: { discussions: 60, posts: 120, users: 2, tags: 2 },
  // Read whole again, with the new discussion and its posts.
  second: { discussions: 61, posts: 122, users: 2, tags: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/posts' && r.query.get('page[offset]') === '100'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.posts WHERE discussion_id = 70'), 2);
    const [d] = await warehouse("SELECT title AS t, comment_count AS c, user_id AS u, last_posted_user_id AS l, is_sticky AS s, json_extract_string(tag_ids, '$[0]') AS g FROM raw.discussions WHERE id = 10");
    assert.deepEqual({ ...d }, { t: 'Question 0', c: 2n, u: 1n, l: 2n, s: true, g: '1' });
    const [t] = await warehouse('SELECT name AS n, parent_id AS p FROM raw.tags WHERE id = 2');
    assert.deepEqual({ ...t }, { n: 'Help', p: 1n });
  },
});
