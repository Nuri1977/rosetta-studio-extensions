'use strict';
// Recorded USDA FoodData Central API v1 for the tests, written by hand in the
// shape of its documentation (fdc.nal.usda.gov/api-guide and its OpenAPI
// spec); NOT captured from the real API. Every value in it is made up.
//
// The api.data.gov key goes in the api_key query parameter. /foods/list takes
// dataType (comma list), pageSize (at most 200), pageNumber, sortBy and
// sortOrder and answers a bare list of abridged foods, with publicationDate
// as M/D/YYYY and foodNutrients [{ number, name, amount, unitName,
// derivationCode }]. /foods/search takes query too and answers { totalHits,
// currentPage, totalPages, foods }. A bad key answers 403 { error }.

const ORIGIN = 'https://api.nal.usda.gov';
const KEY = 'fdc0123456789abcdef0123456789abcdef012345';
const TYPES = ['Foundation', 'SR Legacy', 'Survey (FNDDS)', 'Branded'];

const createFdcApi = () => {
  let more = false;
  let calls = 0;
  const nut = (number, name, amount, unitName) => ({ number, name, amount, unitName, derivationCode: 'A', derivationDescription: 'Analytical' });
  const foods = () => [
    { fdcId: 171705, description: 'Cheese, cheddar', dataType: 'SR Legacy', publicationDate: '4/1/2019', ndbNumber: '1009', foodNutrients: [nut('203', 'Protein', 22.87, 'G'), nut('204', 'Total lipid (fat)', 33.31, 'G')] },
    { fdcId: 2346384, description: 'Apples, raw', dataType: 'Foundation', publicationDate: '12/16/2026', ndbNumber: '9003', foodNutrients: [nut('208', 'Energy', 52, 'KCAL')] },
    { fdcId: 2346390, description: 'Bananas, ripe', dataType: 'Foundation', publicationDate: '12/16/2026', foodNutrients: more ? [nut('208', 'Energy', 89, 'KCAL'), nut('203', 'Protein', 1.09, 'G')] : [nut('208', 'Energy', 89, 'KCAL')] },
    { fdcId: 2700000, description: 'CHEDDAR BITES', dataType: 'Branded', publicationDate: '11/2/2026', brandOwner: 'Snack Co.', gtinUpc: '000111222333', foodNutrients: [] },
  ];
  const handler = (req) => {
    const q = req.query;
    if (q.get('api_key') !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied. Get one at https://fdc.nal.usda.gov' } } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: { code: 'OVER_RATE_LIMIT', message: 'You have exceeded your rate limit.' } } };
    const types = (q.get('dataType') || '').split(',');
    if (types.some((t) => !TYPES.includes(t))) return { status: 400, json: { message: `Invalid data type: ${types.find((t) => !TYPES.includes(t))}` } };
    const size = Number(q.get('pageSize')); const page = Number(q.get('pageNumber') || 1);
    if (!(size >= 1 && size <= 200)) return { status: 400, json: { message: 'pageSize must be 1 to 200' } };
    const mine = foods().filter((f) => types.includes(f.dataType));
    if (req.path === '/fdc/v1/foods/list') return { json: mine.sort((a, b) => a.fdcId - b.fdcId).slice((page - 1) * size, page * size) };
    if (req.path === '/fdc/v1/foods/search') {
      const hits = mine.filter((f) => f.description.toLowerCase().includes(String(q.get('query')).toLowerCase())).map((f) => ({ fdcId: f.fdcId, description: f.description, dataType: f.dataType, gtinUpc: f.gtinUpc, publishedDate: '2026-11-02', brandOwner: f.brandOwner, brandName: f.brandOwner ? 'SNACKY' : undefined, ingredients: f.brandOwner ? 'CHEESE, SALT.' : undefined, marketCountry: 'United States', foodCategory: 'Cheese', modifiedDate: '2026-10-01', servingSize: 28, servingSizeUnit: 'g', score: 512.3, foodNutrients: [{ nutrientId: 1003, nutrientName: 'Protein', nutrientNumber: '203', unitName: 'G', value: 25 }] }));
      return { json: { totalHits: hits.length, currentPage: page, totalPages: Math.max(1, Math.ceil(hits.length / size)), pageList: [1], foodSearchCriteria: {}, foods: hits.slice((page - 1) * size, page * size) } };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => { more = true; } };
};

module.exports = { createFdcApi, ORIGIN, KEY };
