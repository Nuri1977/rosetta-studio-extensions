'use strict';
// Recorded TMDB API v3 for the tests, written by hand in the shape of the TMDB
// API documentation (developer.themoviedb.org); NOT captured from the real API.
// Every title in it is made up.
//
// The API read access token goes in Authorization: Bearer on
// api.themoviedb.org/3. Popular and trending lists answer
// { page, results: [20 a page], total_pages, total_results }; genre lists
// answer { genres }. Errors answer { success: false, status_code, status_message }.

const ORIGIN = 'https://api.themoviedb.org';

const createTmdbApi = () => {
  let calls = 0;
  let extra = 0;
  const list = (page, total, make) => ({ page, results: Array.from({ length: Math.max(0, Math.min(20, total - (page - 1) * 20)) }, (_, i) => make((page - 1) * 20 + i)), total_pages: Math.ceil(total / 20), total_results: total });
  const movie = (k) => ({ adult: false, backdrop_path: `/b${k}.jpg`, genre_ids: [28, 12], id: 1000 + k, original_language: 'en', original_title: `Movie ${k}`, overview: 'Made up.', popularity: 900 - k + extra, poster_path: `/p${k}.jpg`, release_date: k === 3 ? '' : '2026-11-20', title: `Movie ${k}`, video: false, vote_average: 7.1, vote_count: 1200 });
  const tv = (k) => ({ adult: false, backdrop_path: null, genre_ids: [18], id: 2000 + k, origin_country: ['GB'], original_language: 'en', original_name: `Show ${k}`, overview: 'Made up.', popularity: 500 - k, poster_path: null, first_air_date: '2025-01-05', name: `Show ${k}`, vote_average: 8, vote_count: 300 });
  const handler = (req) => {
    if (req.headers.authorization !== 'Bearer eyJ.tmdb') return { status: 401, json: { status_code: 7, status_message: 'Invalid API key: You must be granted a valid key.', success: false } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { status_code: 25, status_message: 'Your request count is over the allowed limit.', success: false } };
    const q = req.query; const page = Number(q.get('page') || 1);
    if (req.path === '/3/authentication') return { json: { success: true, status_code: 1, status_message: 'Success.' } };
    if (q.get('language') !== 'de-DE') return { status: 422, json: { status_code: 22, status_message: 'Invalid page or language.', success: false } };
    if (req.path === '/3/movie/popular') return { json: list(page, 1000, movie) };
    if (req.path === '/3/tv/popular') return { json: list(page, 25 + extra, tv) };
    if (req.path === '/3/trending/all/week') return { json: list(page, 3, (k) => (k === 1 ? { ...tv(k), media_type: 'tv' } : { ...movie(k), media_type: 'movie' })) };
    if (req.path === '/3/genre/movie/list') return { json: { genres: [{ id: 28, name: 'Action' }, { id: 12, name: 'Abenteuer' }] } };
    if (req.path === '/3/genre/tv/list') return { json: { genres: [{ id: 18, name: 'Drama' }] } };
    return { status: 404, json: { status_code: 34, status_message: 'The resource you requested could not be found.', success: false } };
  };
  return { handler, advance: () => { extra = 1; } };
};

module.exports = { createTmdbApi, ORIGIN };
