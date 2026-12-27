'use strict';
// Recorded Trakt API for the tests, written by hand in the shape of Trakt's
// API documentation (trakt.docs.apiary.io); NOT captured from a real profile.
// Every name in it is made up.
//
// trakt-api-key (the app's Client ID) and trakt-api-version: 2 headers on
// https://api.trakt.tv. Lists are plain arrays with page and limit, and
// history takes start_at. A bad key gets 403 with no body, a private profile
// 401. One 429.

const ORIGIN = 'https://api.trakt.tv';
const KEY = 'trakt_recorded_client';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString();

const createTraktApi = () => {
  let calls = 0;
  const T0 = Date.now() - 300 * DAY;
  const movie = (k) => ({ title: `Film ${k}`, year: 2000 + (k % 25), ids: { trakt: 10000 + k, slug: `film-${k}`, imdb: `tt${1000000 + k}`, tmdb: 500 + k } });
  const show = { title: 'Lake Stories', year: 2021, ids: { trakt: 777, slug: 'lake-stories', imdb: 'tt7770000', tmdb: 77 } };
  const history = [];
  const add = (k, t) => history.push(k % 4 ? { id: 5000000 + k, watched_at: iso(t), action: 'watch', type: 'movie', movie: movie(k) } : { id: 5000000 + k, watched_at: iso(t), action: 'scrobble', type: 'episode', episode: { season: 1, number: k / 4, title: `Episode ${k / 4}`, ids: { trakt: 90000 + k } }, show });
  for (let k = 1; k <= 250; k += 1) add(k, T0 + k * DAY);
  const ratings = [{ rated_at: iso(T0 + DAY), rating: 8, type: 'movie', movie: movie(1) }, { rated_at: iso(T0 + 2 * DAY), rating: 9, type: 'show', show }, { rated_at: iso(T0 + 3 * DAY), rating: 7, type: 'episode', episode: { season: 1, number: 1, title: 'Episode 1', ids: { trakt: 90004 } }, show }];
  const watchlist = [{ rank: 1, id: 101, listed_at: iso(T0), notes: null, type: 'movie', movie: movie(400) }, { rank: 2, id: 102, listed_at: iso(T0), notes: 'Next', type: 'show', show }];
  const page = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 10), 100);
    const p = Number(q.get('page') || 1);
    return { json: rows.slice((p - 1) * limit, p * limit), headers: { 'x-pagination-page': String(p), 'x-pagination-page-count': String(Math.max(1, Math.ceil(rows.length / limit))) } };
  };
  const handler = (req) => {
    if (req.headers['trakt-api-key'] !== KEY || req.headers['trakt-api-version'] !== '2') return { status: 403, text: '' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'rate_limited' } };
    if (!req.path.startsWith('/users/lake-viewer')) return { status: 404, text: '' };
    const p = req.path.slice('/users/lake-viewer'.length);
    if (p === '') return { json: { username: 'lake-viewer', private: false, name: 'Lake Viewer', vip: false, ids: { slug: 'lake-viewer' } } };
    if (p === '/history') {
      const since = req.query.get('start_at');
      return page(history.filter((h) => !since || h.watched_at >= since).sort((a, b) => (a.watched_at < b.watched_at ? 1 : -1)), req.query);
    }
    if (p === '/ratings') return page(ratings, req.query);
    if (p === '/watchlist') return page(watchlist, req.query);
    return { status: 404, text: '' };
  };
  return { key: KEY, handler, advance: () => { add(251, Date.now() - 60000); ratings[0].rating = 10; } };
};

module.exports = { createTraktApi, ORIGIN };
