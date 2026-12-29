'use strict';
// End to end against recorded Hacker News search answers
// (tests/recorded/hacker-newsApi.js, sample data written by hand in the shape
// of the Hacker News search API documentation, not captured from the real
// service): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new story and
// comment and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHackerNewsApi, ORIGIN } = require('./recorded/hacker-newsApi');
const connector = require('../main');

const api = createHackerNewsApi();

runRecordedApiSuite({
  name: 'Hacker News',
  type: 'source-hacker-news',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: '2025-12-25' },
  badConfig: { start_date: 'last week' },
  badMessage: /The start date is a day written YYYY-MM-DD/,
  streams: ['stories', 'comments', 'jobs', 'polls'],
  first: { stories: 300, comments: 900, jobs: 12, polls: 2 },
  second: { stories: 2, comments: 2, jobs: 1, polls: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('tags') === 'comment' && /^created_at_i>=\d+,created_at_i<\d+$/.test(r.query.get('numericFilters'))), 'reads time windows');
    assert.equal(await n('SELECT count(*) AS n FROM raw.stories'), 301);
    const [c] = await warehouse("SELECT story_id, author, points FROM raw.comments WHERE id = 'c41'");
    assert.deepEqual({ ...c }, { story_id: 1001n, author: 'user11', points: null });
  },
});
