'use strict';
// Recorded Open Food Facts answers for the tests, written by hand in the
// shape of the Open Food Facts API v2 documentation
// (openfoodfacts.github.io/openfoodfacts-server/api); NOT captured from the
// real service. Every product in it is made up.
//
// /api/v2/search is { count, page, page_count, page_size, products: [...],
// skip }; only the fields asked for come back. Tag filters such as
// countries_tags_en take English tags like north-macedonia.

const ORIGIN = 'https://world.openfoodfacts.org';

const createOpenFoodFactsApi = () => {
  let n = 230;
  const product = (i) => ({ code: String(5310000000000 + i), product_name: `Sample Ajvar ${i}`, generic_name: 'Roasted pepper spread', brands: i % 2 ? 'Sample Foods' : 'Other Brand', quantity: '350 g', countries_tags: ['en:north-macedonia', ...(i % 4 ? [] : ['en:albania'])], categories_tags: ['en:spreads', i % 3 ? 'en:vegetable-spreads' : 'en:sauces'], labels_tags: ['en:vegan'], nutriscore_grade: 'c', nova_group: 3, ecoscore_grade: 'b', nutriments: { 'energy-kcal_100g': 120 + (i % 10), fat_100g: 8.5, 'saturated-fat_100g': 1.2, carbohydrates_100g: 9, sugars_100g: 7.5, fiber_100g: 3, proteins_100g: 1.5, salt_100g: 1.1, fat_unit: 'g' }, ingredients: [{ id: 'en:red-pepper', text: 'red peppers', rank: 1, percent_estimate: 80, vegan: 'yes', vegetarian: 'yes' }, { id: 'en:sunflower-oil', text: 'sunflower oil', rank: 2, percent_estimate: 15, vegan: 'yes', vegetarian: 'yes' }, ...(i % 5 ? [] : [{ id: 'en:garlic', text: 'garlic', rank: 3, percent_estimate: 5, vegan: 'yes', vegetarian: 'yes' }])], ingredients_text: 'red peppers, sunflower oil', allergens_tags: [], image_url: 'https://images.openfoodfacts.org/images/products/sample.jpg', created_t: 1600000000 + i, last_modified_t: 1700000000 + i });
  const handler = (req) => {
    if (req.path !== '/api/v2/search') return { status: 404, json: { status: 0, status_verbose: 'not found' } };
    if (!/RosettaInlet/.test(req.headers['user-agent'] || '')) return { status: 403, json: { status: 0, status_verbose: 'please set a user agent' } };
    const c = req.query.get('countries_tags_en'); const b = req.query.get('brands_tags');
    let list = Array.from({ length: n }, (_, k) => product(k + 1));
    if (c) list = list.filter((p) => p.countries_tags.includes(`en:${c}`));
    if (b) list = list.filter((p) => p.brands.toLowerCase().replace(/ /g, '-') === b);
    const size = Number(req.query.get('page_size') || 24); const page = Number(req.query.get('page') || 1);
    const fields = (req.query.get('fields') || '').split(',').filter(Boolean);
    const pick = (p) => (fields.length ? Object.fromEntries(fields.filter((f) => f in p).map((f) => [f, p[f]])) : p);
    return { json: { count: list.length, page, page_count: Math.min(size, Math.max(0, list.length - (page - 1) * size)), page_size: size, products: list.slice((page - 1) * size, page * size).map(pick), skip: (page - 1) * size } };
  };
  const advance = () => { n += 10; };
  return { handler, advance };
};

module.exports = { createOpenFoodFactsApi, ORIGIN };
