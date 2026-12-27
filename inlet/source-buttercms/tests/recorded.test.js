'use strict';
// End to end against recorded ButterCMS answers (tests/recorded/butterApi.js,
// sample data written by hand in the shape of ButterCMS's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a renamed post and a new tag, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createButterApi, ORIGIN } = require('./recorded/butterApi');
const connector = require('../main');

const api = createButterApi();

runRecordedApiSuite({
  name: 'ButterCMS',
  type: 'source-buttercms',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, page_types: '*, landing', preview: true },
  badConfig: { api_token: 'wrong' },
  badMessage: /ButterCMS refused the read token \(Invalid token\.\)/,
  streams: ['posts', 'authors', 'categories', 'tags', 'pages'],
  first: { posts: 104, authors: 1, categories: 1, tags: 2, pages: 4 },
  // Every stream is a full refresh, so the second sync reads all again.
  second: { posts: 104, authors: 1, categories: 1, tags: 3, pages: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/posts/' && r.query.get('page') === '2' && r.query.get('exclude_body') === 'true'));
    const [p] = await warehouse("SELECT page_type, fields->>'$.hero.title' AS hero FROM raw.pages WHERE slug = 'lp-2'");
    assert.deepEqual(p, { page_type: 'landing', hero: 'Hero 2' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.pages WHERE page_type = '*' AND slug = 'about'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.posts WHERE title = 'Post renamed' AND author_slug = 'amelie'"), 1);
  },
});
