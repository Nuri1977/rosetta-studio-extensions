'use strict';
// End to end against a recorded Open Trivia DB API
// (tests/recorded/openTriviaDbApi.js, sample data written by hand in the shape
// of the documented API, not captured from the real service): check, discover,
// a first sync into a DuckDB warehouse, then a second sync that adds new
// questions and keeps a repeated one once.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenTriviaDbApi, ORIGIN } = require('./recorded/openTriviaDbApi');
const connector = require('../main');

const api = createOpenTriviaDbApi();

runRecordedApiSuite({
  name: 'Open Trivia DB',
  type: 'source-open-trivia-db',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { amount: 10, category: 9, difficulty: 'easy' },
  streams: ['categories', 'category_counts', 'questions'],
  first: { categories: 2, category_counts: 2, questions: 2 },
  second: { categories: 2, category_counts: 2, questions: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT question, incorrect_answers FROM raw.questions ORDER BY question');
    assert.equal(rows.length, 3);
    assert.deepEqual(JSON.parse(rows[0].incorrect_answers), ['6', '10', '12']);
    const c = await warehouse('SELECT total::INTEGER AS total, hard::INTEGER AS hard FROM raw.category_counts WHERE category_id = 17');
    assert.deepEqual(c[0], { total: 250, hard: 10 });
  },
});
