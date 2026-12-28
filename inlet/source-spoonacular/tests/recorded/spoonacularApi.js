'use strict';
// Recorded Spoonacular API for the tests, written by hand in the shape of the
// Spoonacular food API documentation (spoonacular.com/food-api/docs); NOT
// captured from the real API. Every value in it is made up.
//
// The key goes in the x-api-key header on api.spoonacular.com.
// /recipes/complexSearch takes query, cuisine, diet, type, sort,
// addRecipeInformation, fillIngredients, addRecipeNutrition, number (at most
// 100) and offset (at most 900), and answers { results, offset, number,
// totalResults }. A bad key answers 401 { status: 'failure', code, message };
// used-up daily points answer 402.

const ORIGIN = 'https://api.spoonacular.com';
const KEY = 'spoon0123456789abcdef0123456789ab';

const createSpoonacularApi = () => {
  let calls = 0;
  const recipes = [
    { id: 715538, title: 'Made-up Bruschetta Pasta', cuisines: ['Italian'], vegetarian: true },
    { id: 716429, title: 'Made-up Garlicky Pasta', cuisines: ['Italian', 'Mediterranean'], vegetarian: false },
  ];
  const full = (r) => ({ ...r, image: `https://img.spoonacular.com/recipes/${r.id}-312x231.jpg`, imageType: 'jpg', readyInMinutes: 35, servings: 4, sourceName: 'Made-up Blog', sourceUrl: `https://blog.example/${r.id}`, spoonacularSourceUrl: `https://spoonacular.com/recipe-${r.id}`, healthScore: 19, spoonacularScore: 83.5, pricePerServing: 163.15, aggregateLikes: 209, vegan: false, glutenFree: false, dairyFree: !r.vegetarian, veryHealthy: false, cheap: false, veryPopular: true, dishTypes: ['lunch', 'main course'], diets: r.vegetarian ? ['lacto ovo vegetarian'] : [], summary: 'Made up.',
    extendedIngredients: [{ id: 20420, aisle: 'Pasta and Rice', consistency: 'SOLID', name: 'pasta', original: '1 pound pasta', amount: 1, unit: 'pound' }, { id: 11215, aisle: 'Produce', consistency: 'SOLID', name: 'garlic', original: '3 cloves garlic', amount: 3, unit: 'cloves' }, { aisle: '?', name: 'love', original: 'a pinch of love', amount: 1, unit: 'pinch' }],
    nutrition: { nutrients: [{ name: 'Calories', amount: 543.36, unit: 'kcal', percentOfDailyNeeds: 27.17 }, { name: 'Protein', amount: 16.2, unit: 'g', percentOfDailyNeeds: 32.4 }] } });
  const handler = (req) => {
    const q = req.query;
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { status: 'failure', code: 401, message: 'You are not authorized. Please read https://spoonacular.com/food-api/docs#Authentication' } };
    if (req.path !== '/recipes/complexSearch') return { status: 404, json: { status: 'failure', code: 404, message: 'Not found' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { status: 'failure', code: 429, message: 'You are not allowed to make more than 5 requests per second.' } };
    const rows = recipes.filter((r) => (!q.get('query') || r.title.toLowerCase().includes(q.get('query'))) && (!q.get('cuisine') || r.cuisines.some((c) => c.toLowerCase() === q.get('cuisine'))));
    if (q.get('number') === '1') return { json: { results: rows.slice(0, 1).map((r) => ({ id: r.id, title: r.title })), offset: 0, number: 1, totalResults: rows.length } };
    if (q.get('addRecipeInformation') !== 'true' || q.get('fillIngredients') !== 'true' || q.get('addRecipeNutrition') !== 'true') return { status: 400, json: { status: 'failure', code: 400, message: 'missing flags' } };
    const offset = Number(q.get('offset') || 0); const number = Number(q.get('number'));
    if (offset > 900 || number > 100) return { status: 400, json: { status: 'failure', code: 400, message: 'offset must be at most 900 and number at most 100' } };
    return { json: { results: rows.slice(offset, offset + number).map(full), offset, number, totalResults: rows.length } };
  };
  return { handler, advance: () => { recipes.push({ id: 782585, title: 'Made-up Pasta Salad', cuisines: ['Italian'], vegetarian: true }); } };
};

module.exports = { createSpoonacularApi, ORIGIN, KEY };
