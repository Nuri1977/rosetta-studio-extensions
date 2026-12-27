'use strict';
// Recorded Tandoor Recipes API for the tests, written by hand in the shape of
// Tandoor's API documentation (its /docs/api/ schema); NOT captured from a
// real server. Every name and ID in it is made up.
//
// Bearer token. Lists page with page and page_size and give count, next and
// previous links.

const ORIGIN = 'https://tandoor.example.com';
const TOKEN = 'tda_recorded';

const createTandoorApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01T${String(8 + Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00+02:00`;
  const recipe = (k) => ({ id: k, name: `Recipe ${k}`, description: 'Made up.', image: null, keywords: [{ id: 1, label: 'dinner', name: 'dinner' }], working_time: 20, waiting_time: 10, created_by: 1, created_at: t(k), updated_at: t(k), internal: true, private: false, servings: 4, servings_text: 'plates', rating: k === 1 ? 4.5 : null, last_cooked: k === 1 ? t(200) : null, new: false, recent: '0' });
  const lists = {
    '/api/recipe/': Array.from({ length: 101 }, (_, k) => recipe(k + 1)),
    '/api/keyword/': [{ id: 1, name: 'dinner', label: 'dinner', full_name: 'dinner', icon: null, description: '', parent: null, numchild: 0, created_at: t(0), updated_at: t(0) }],
    '/api/food/': [{ id: 1, name: 'tomato', plural_name: 'tomatoes', full_name: 'tomato', description: '', url: '', recipe: null, supermarket_category: { id: 2, name: 'Vegetables' }, food_onhand: true, ignore_shopping: false, parent: null, numchild: 0, properties: [], fdc_id: 11529 }],
    '/api/unit/': [{ id: 1, name: 'g', plural_name: 'g', description: null, base_unit: 'g', open_data_slug: 'gram' }],
    '/api/cook-log/': [{ id: 1, recipe: 1, servings: 4, rating: 5, comment: 'Good.', created_by: 1, created_at: t(200) }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    const rows = lists[req.path];
    if (!rows) return { status: 404, json: { detail: 'Not found.' } };
    const size = Number(req.query.get('page_size') || 25); const p = Number(req.query.get('page') || 1);
    const link = (n) => `${ORIGIN}${req.path}?page=${n}&page_size=${size}`;
    return { json: { count: rows.length, next: p * size < rows.length ? link(p + 1) : null, previous: p > 1 ? link(p - 1) : null, results: rows.slice((p - 1) * size, p * size) } };
  };
  const advance = () => { lists['/api/recipe/'].push(recipe(102)); lists['/api/cook-log/'].push({ id: 2, recipe: 2, servings: 2, rating: null, comment: null, created_by: 1, created_at: t(220) }); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createTandoorApi, ORIGIN };
