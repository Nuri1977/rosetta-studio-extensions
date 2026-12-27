'use strict';
// End to end against recorded Tandoor Recipes answers
// (tests/recorded/tandoorApi.js, sample data written by hand in the shape of
// Tandoor's API documentation, not captured from a real server): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new recipe and cook log entry, and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTandoorApi, ORIGIN } = require('./recorded/tandoorApi');
const connector = require('../main');

const api = createTandoorApi();

runRecordedApiSuite({
  name: 'Tandoor Recipes',
  type: 'source-tandoor',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Tandoor refused the token \(Invalid token\.\)/,
  streams: ['recipes', 'keywords', 'foods', 'units', 'cook_log'],
  first: { recipes: 101, keywords: 1, foods: 1, units: 1, cook_log: 1 },
  second: { recipes: 102, keywords: 1, foods: 1, units: 1, cook_log: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/recipe/' && r.query.get('page') === '2'));
    const [r] = await warehouse("SELECT name, working_time::INTEGER AS w, rating, keywords->>'$[0].name' AS kw, strftime(created_at, '%Y-%m-%d %H:%M') AS c FROM raw.recipes WHERE id = 1");
    assert.deepEqual(r, { name: 'Recipe 1', w: 20, rating: 4.5, kw: 'dinner', c: '2026-10-01 06:01' });
    const [f] = await warehouse('SELECT supermarket_category, food_onhand FROM raw.foods');
    assert.deepEqual(f, { supermarket_category: 'Vegetables', food_onhand: true });
  },
});
