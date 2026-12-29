'use strict';
// End to end against recorded Disqus answers (tests/recorded/disqusApi.js,
// sample data written by hand in the shape of Disqus's API documentation, not
// captured from a real forum): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// post and a renamed user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDisqusApi, ORIGIN } = require('./recorded/disqusApi');
const connector = require('../main');

const api = createDisqusApi();

runRecordedApiSuite({
  name: 'Disqus',
  type: 'source-disqus',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, forum: 'https://Demo.disqus.com/', start_date: '2026-01-01' },
  badConfig: { api_key: 'wrong', forum: 'demo' },
  badMessage: /Disqus refused the request \(Invalid API key\)/,
  streams: ['posts', 'threads', 'users', 'categories'],
  first: { posts: 230, threads: 3, users: 4, categories: 1 },
  second: { posts: 2, threads: 3, users: 4, categories: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/3.0/forums/listPosts.json' && r.query.get('cursor') === '200:0:0'), 'follows the cursor');
    const [p] = await warehouse("SELECT author_username AS a, thread AS t, strftime(created_at, '%Y-%m-%d %H:%M') AS c FROM raw.posts WHERE id = '9005'");
    assert.deepEqual({ ...p }, { a: 'kim1', t: '102', c: '2026-01-01 05:00' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.posts WHERE author_is_anonymous'), 24);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE name = 'Kim Renamed'"), 1);
  },
});
