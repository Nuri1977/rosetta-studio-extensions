'use strict';
// Recorded Mealie REST API for the tests, written by hand in the shape of
// Mealie's API documentation (docs.mealie.io and the OpenAPI page at /docs of
// every Mealie); NOT captured from a real server. Every name in it is made up.
//
// Bearer token. Lists are { page, per_page, total, total_pages, items, next,
// previous }, paged by page and perPage. Errors carry { detail }; one 429.

const ORIGIN = 'https://mealie.example.com';
const TOKEN = 'mealie_recorded';
const DAY = 24 * 3600 * 1000;
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const createMealieApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const G = uuid(9000);
  const org = (base, names) => names.map((name, k) => ({ id: uuid(base + k), name, slug: name.toLowerCase(), groupId: G }));
  const categories = org(100, ['Dinner', 'Breakfast', 'Dessert']);
  const tags = org(200, ['Quick', 'Vegan']);
  const tools = org(300, ['Oven', 'Blender']).map((t, k) => ({ ...t, onHand: k === 0 }));
  const recipes = Array.from({ length: 130 }, (_, k) => ({ id: uuid(k + 1), userId: uuid(1), groupId: G, householdId: uuid(2), name: `Recipe ${k + 1}`, slug: `recipe-${k + 1}`, image: 'a1', recipeYield: '4 servings', totalTime: '45 minutes', prepTime: '15 minutes', cookTime: null, performTime: '30 minutes', description: '', recipeCategory: [categories[k % 3]], tags: k % 2 ? [tags[0]] : [], tools: [], rating: k % 5, orgURL: null, dateAdded: new Date(T0 + k * 3600000).toISOString().slice(0, 10), dateUpdated: iso(T0 + k * 3600000), createdAt: iso(T0 + k * 3600000), updatedAt: iso(T0 + k * 3600000), lastMade: null }));
  const events = Array.from({ length: 30 }, (_, k) => ({ id: uuid(500 + k), recipeId: recipes[k].id, userId: uuid(1), subject: k % 2 ? 'Made it' : 'Recipe created', eventType: k % 2 ? 'comment' : 'system', eventMessage: null, image: null, timestamp: iso(T0 + k * DAY), createdAt: iso(T0 + k * DAY), updatedAt: iso(T0 + k * DAY) }));
  const foods = Array.from({ length: 8 }, (_, k) => ({ id: uuid(700 + k), name: `food ${k}`, pluralName: null, description: '', extras: {}, labelId: k ? null : uuid(800), label: k ? null : { id: uuid(800), name: 'Produce', color: '#00ff00' }, onHand: false, createdAt: iso(T0), updatedAt: iso(T0) }));
  const units = [{ id: uuid(900), name: 'cup', pluralName: 'cups', description: '', fraction: true, abbreviation: 'c', useAbbreviation: false, createdAt: iso(T0), updatedAt: iso(T0) }];
  const page = (all, req) => {
    const p = Number(req.query.get('page') || 1); const per = Number(req.query.get('perPage') || 50);
    const pages = Math.max(1, Math.ceil(all.length / per));
    return { json: { page: p, per_page: per, total: all.length, total_pages: pages, items: all.slice((p - 1) * per, p * per), next: p < pages ? `/recipes?page=${p + 1}&perPage=${per}` : null, previous: null } };
  };
  const lists = { '/api/recipes': recipes, '/api/recipes/timeline/events': events, '/api/organizers/categories': categories, '/api/organizers/tags': tags, '/api/organizers/tools': tools, '/api/foods': foods, '/api/units': units };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { detail: 'Could not validate credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Too many requests' } };
    if (req.path === '/api/users/self') return { json: { id: uuid(1), username: 'ana', fullName: 'Ana', admin: false, groupId: G } };
    if (lists[req.path]) return page(lists[req.path], req);
    return { status: 404, json: { detail: 'Not Found' } };
  };
  const advance = () => {
    events.push({ ...events[1], id: uuid(600), subject: 'Made it again', timestamp: iso(Date.now()) });
    recipes[0] = { ...recipes[0], rating: 5, lastMade: iso(Date.now()), updatedAt: iso(Date.now()) };
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createMealieApi, ORIGIN };
