'use strict';
// Recorded RAWG answers for the tests, written by hand in the shape of the
// RAWG API documentation (api.rawg.io/docs); NOT captured from a real
// account. Every game in it is made up.
//
// Lists are { count, next, previous, results }, page_size up to 40, with next
// an absolute link that keeps the query. A bad key is a 401 { error }.
// One 429 on the way.

const ORIGIN = 'https://api.rawg.io';
const KEY = 'recorded0000000000000000000000aa';
const T0 = Date.UTC(2026, 0, 1);
const iso = (t) => new Date(t).toISOString().slice(0, 19);

const createRawgApi = () => {
  let calls = 0;
  const games = [];
  for (let k = 1; k <= 130; k += 1) games.push({ id: k, slug: `recorded-quest-${k}`, name: `Recorded Quest ${k}`, released: '2024-05-01', tba: false, background_image: null, rating: 4.1, rating_top: 5, ratings_count: k, reviews_count: k, added: k * 10, metacritic: k % 3 ? 80 : null, playtime: 12, suggestions_count: 300, updated: iso(T0 - k * 7200000), esrb_rating: k % 2 ? { id: 4, name: 'Mature', slug: 'mature' } : null, genres: [{ id: 4, name: 'Action', slug: 'action' }], platforms: [{ platform: { id: 4, name: 'PC', slug: 'pc' } }, { platform: { id: 187, name: 'PlayStation 5', slug: 'playstation5' } }], stores: [{ id: 1, store: { id: 1, name: 'Steam', slug: 'steam' } }], tags: [{ id: 31, name: 'Singleplayer', slug: 'singleplayer' }] });
  const genres = Array.from({ length: 19 }, (_, k) => ({ id: k + 1, name: `Genre ${k + 1}`, slug: `genre-${k + 1}`, games_count: 1000 + k, image_background: null }));
  const platforms = Array.from({ length: 51 }, (_, k) => ({ id: k + 1, name: `Platform ${k + 1}`, slug: `platform-${k + 1}`, games_count: 10 * k, year_start: k % 2 ? 2000 : null, year_end: null }));
  const parents = [1, 2, 3].map((k) => ({ id: k, name: `Family ${k}`, slug: `family-${k}`, platforms: [{ id: k * 10, name: 'x', slug: `p${k}` }] }));
  const stores = Array.from({ length: 10 }, (_, k) => ({ id: k + 1, name: `Store ${k + 1}`, slug: `store-${k + 1}`, domain: `store${k + 1}.example`, games_count: 500 }));
  const page = (rows, req) => {
    const per = Math.min(Number(req.query.get('page_size') || 20), 40); const p = Number(req.query.get('page') || 1);
    const next = p * per < rows.length ? (() => { const u = new URL(`${ORIGIN}${req.path}`); req.query.forEach((v, k) => u.searchParams.set(k, v)); u.searchParams.set('page', String(p + 1)); return u.toString(); })() : null;
    return { json: { count: rows.length, next, previous: null, results: rows.slice((p - 1) * per, p * per) } };
  };
  const handler = (req) => {
    if (req.query.get('key') !== KEY) return { status: 401, json: { error: 'The key parameter is not provided or not valid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/api/games') {
      const [from, to] = (req.query.get('updated') || '0000,9999').split(',');
      return page(games.filter((g) => g.updated.slice(0, 10) >= from && g.updated.slice(0, 10) <= to).sort((a, b) => (a.updated < b.updated ? 1 : -1)), req);
    }
    if (req.path === '/api/genres') return page(genres, req);
    if (req.path === '/api/platforms') return page(platforms, req);
    if (req.path === '/api/platforms/lists/parents') return page(parents, req);
    if (req.path === '/api/stores') return page(stores, req);
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { games.push({ ...games[0], id: 999, slug: 'fresh', name: 'Fresh Game', updated: iso(T0 + 3600000) }); };
  return { key: KEY, handler, advance };
};

module.exports = { createRawgApi, ORIGIN };
