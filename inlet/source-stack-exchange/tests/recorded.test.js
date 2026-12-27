'use strict';
// End to end against recorded Stack Exchange answers
// (tests/recorded/stackExchangeApi.js, sample data written by hand in the shape
// of the Stack Exchange API 2.3 documentation, not captured from the real API):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one busy answer on the way), then new posts and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStackExchangeApi, ORIGIN } = require('./recorded/stackExchangeApi');
const connector = require('../main');

const api = createStackExchangeApi();

runRecordedApiSuite({
  name: 'Stack Exchange',
  type: 'source-stack-exchange',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { site: ' StackOverflow ', start_date: '2026-12-01', api_key: ` ${api.key} ` },
  badConfig: { site: 'stackoverflow', start_date: '2026-12-01', api_key: 'wrong' },
  badMessage: /Stack Exchange refused the request/,
  streams: ['questions', 'answers', 'comments', 'tags', 'site_totals'],
  first: { questions: 3, answers: 2, comments: 3, tags: 3, site_totals: 1 },
  // Posts from the newest creation time seen (read again) on.
  second: { questions: 2, answers: 2, comments: 2, tags: 3, site_totals: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT question_id::INTEGER AS id, owner_display_name AS who, creation_date::VARCHAR AS t FROM raw.questions ORDER BY question_id');
    assert.deepEqual(rows.map((r) => r.id), [1, 2, 3, 4]);
    assert.match(rows[0].t, /^2026-12-20 10:00:00/);
    const [n] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.comments WHERE reply_to_user_id IS NOT NULL');
    assert.deepEqual(n, { n: 2 });
  },
});
