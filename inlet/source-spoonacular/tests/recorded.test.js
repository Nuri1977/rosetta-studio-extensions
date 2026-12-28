'use strict';
// End to end against recorded Spoonacular answers (tests/recorded/spoonacularApi.js,
// sample data written by hand in the shape of the Spoonacular food API
// documentation, not captured from the real API): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new recipe and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSpoonacularApi, ORIGIN, KEY } = require('./recorded/spoonacularApi');
const connector = require('../main');

const api = createSpoonacularApi();

runRecordedApiSuite({
  name: 'Spoonacular',
  type: 'source-spoonacular',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, query: 'pasta', cuisine: 'italian' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Spoonacular refused the API key/,
  streams: ['recipes', 'recipe_ingredients', 'recipe_nutrients'],
  first: { recipes: 2, recipe_ingredients: 6, recipe_nutrients: 4 },
  second: { recipes: 3, recipe_ingredients: 9, recipe_nutrients: 6 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.every((r) => r.query.get('number') === '1' || r.query.get('cuisine') === 'italian'), 'filters by cuisine');
    const [r] = await warehouse("SELECT ready_in_minutes, price_per_serving, dairy_free, cuisines FROM raw.recipes WHERE id = 716429");
    assert.deepEqual({ ...r, cuisines: JSON.parse(r.cuisines) }, { ready_in_minutes: 35n, price_per_serving: 163.15, dairy_free: true, cuisines: ['Italian', 'Mediterranean'] });
    const [i] = await warehouse("SELECT count(*)::INT AS n FROM raw.recipe_ingredients WHERE ingredient_id = 0");
    assert.equal(i.n, 3);
    const [n] = await warehouse("SELECT amount, unit FROM raw.recipe_nutrients WHERE recipe_id = 715538 AND name = 'Calories'");
    assert.deepEqual({ ...n }, { amount: 543.36, unit: 'kcal' });
  },
});
