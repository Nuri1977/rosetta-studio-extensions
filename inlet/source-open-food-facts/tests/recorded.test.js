'use strict';
// End to end against recorded Open Food Facts answers
// (tests/recorded/open-food-factsApi.js, sample data written by hand in the
// shape of the Open Food Facts API v2 documentation, not captured from the
// real service): check, discover, a first sync of one brand's products in
// one country, their ingredients and categories into a DuckDB warehouse
// (paging), then new products and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenFoodFactsApi, ORIGIN } = require('./recorded/open-food-factsApi');
const connector = require('../main');

const api = createOpenFoodFactsApi();
const ing = (k) => 2 * k + Math.floor((2 * k + 4) / 10); // k odd-numbered products; garlic in those ending in 5

runRecordedApiSuite({
  name: 'Open Food Facts',
  type: 'source-open-food-facts',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { country: 'North Macedonia', brand: 'Sample Foods' },
  badConfig: {},
  badMessage: /country, a category or a brand/,
  streams: ['products', 'product_ingredients', 'product_categories'],
  first: { products: 115, product_ingredients: ing(115), product_categories: 230 },
  second: { products: 120, product_ingredients: ing(120), product_categories: 240 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('countries_tags_en') === 'north-macedonia' && r.query.get('brands_tags') === 'sample-foods' && r.query.get('page') === '2' && r.query.get('page_size') === '100'), 'filters by country and brand and reads the second page');
    const [p] = await warehouse("SELECT product_name, energy_kcal_100g, saturated_fat_100g, nova_group FROM raw.products WHERE code = '5310000000003'");
    assert.deepEqual({ ...p }, { product_name: 'Sample Ajvar 3', energy_kcal_100g: 123, saturated_fat_100g: 1.2, nova_group: 3n });
    assert.equal(await n("SELECT count(*) AS n FROM raw.product_categories WHERE category = 'en:sauces'"), 40);
    assert.equal(await n("SELECT count(*) AS n FROM raw.product_ingredients WHERE ingredient_id = 'en:garlic'"), 24);
  },
});
