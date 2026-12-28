'use strict';
// End to end against recorded FoodData Central answers
// (tests/recorded/fdcApi.js, sample data written by hand in the shape of the
// FoodData Central API v1 documentation, not captured from the real API):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a nutrient added to a food and a
// second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFdcApi, ORIGIN, KEY } = require('./recorded/fdcApi');
const connector = require('../main');

const api = createFdcApi();

runRecordedApiSuite({
  name: 'FoodData Central',
  type: 'source-fooddata-central',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, data_types: 'Foundation, SR Legacy, Branded', search_query: ' cheddar ' },
  badConfig: { api_key: 'wrong', data_types: 'Foundation' },
  badMessage: /FoodData Central refused the API key/,
  streams: ['foods', 'food_nutrients', 'search_foods'],
  first: { foods: 4, food_nutrients: 4, search_foods: 2 },
  second: { foods: 4, food_nutrients: 5, search_foods: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/fdc/v1/foods/list' && r.query.get('dataType') === 'Foundation,SR Legacy,Branded'), 'asks for the chosen data types');
    const [f] = await warehouse('SELECT description, publication_date::VARCHAR AS d, nutrient_count FROM raw.foods WHERE fdc_id = 171705');
    assert.deepEqual({ ...f }, { description: 'Cheese, cheddar', d: '2019-04-01', nutrient_count: 2n });
    const [n] = await warehouse("SELECT amount, unit_name FROM raw.food_nutrients WHERE fdc_id = 2346390 AND nutrient_number = '203'");
    assert.deepEqual({ ...n }, { amount: 1.09, unit_name: 'G' });
  },
});
