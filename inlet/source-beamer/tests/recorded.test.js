'use strict';
// End to end against recorded Beamer answers (tests/recorded/beamerApi.js,
// sample data written by hand in the shape of Beamer's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// NPS answer, a new request and more views, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBeamerApi, ORIGIN } = require('./recorded/beamerApi');
const connector = require('../main');

const api = createBeamerApi();

runRecordedApiSuite({
  name: 'Beamer',
  type: 'source-beamer',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2025-06-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Beamer refused the API key \(Invalid API key\)/,
  streams: ['posts', 'feature_requests', 'nps_responses'],
  first: { posts: 120, feature_requests: 30, nps_responses: 70 },
  second: { posts: 120, feature_requests: 31, nps_responses: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v0/posts' && r.query.get('page') === '3'), 'pages with page');
    const [p] = await warehouse('SELECT title, language, views, post_url AS u FROM raw.posts WHERE id = 1');
    assert.deepEqual({ ...p }, { title: 'Post 1', language: 'EN', views: 999n, u: 'https://app.getbeamer.com/acme/en/post-1' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.nps_responses'), 71);
    assert.equal(await n("SELECT count(*) AS n FROM raw.feature_requests WHERE status = 'planned'"), 10);
  },
});
