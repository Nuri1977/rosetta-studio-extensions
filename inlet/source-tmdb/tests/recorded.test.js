'use strict';
// End to end against recorded TMDB answers (tests/recorded/tmdbApi.js, sample
// data written by hand in the shape of the TMDB API documentation, not captured
// from the real API): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way, popular movies cut
// at the pages set and popular TV at its last page), then a new show and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTmdbApi, ORIGIN } = require('./recorded/tmdbApi');
const connector = require('../main');

const api = createTmdbApi();

runRecordedApiSuite({
  name: 'TMDB',
  type: 'source-tmdb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ' eyJ.tmdb ', language: 'de-DE', max_pages: 2 },
  badConfig: { access_token: 'wrong' },
  badMessage: /TMDB refused the access token/,
  streams: ['popular_movies', 'popular_tv', 'trending', 'movie_genres', 'tv_genres'],
  first: { popular_movies: 40, popular_tv: 25, trending: 3, movie_genres: 2, tv_genres: 1 },
  second: { popular_movies: 40, popular_tv: 26, trending: 3, movie_genres: 2, tv_genres: 1 },
  after: async ({ warehouse }) => {
    const [t] = await warehouse("SELECT title, release_date::VARCHAR AS d FROM raw.trending WHERE media_type = 'tv'");
    assert.deepEqual({ ...t }, { title: 'Show 1', d: '2025-01-05' });
    const [m] = await warehouse('SELECT release_date, genre_ids::VARCHAR AS g FROM raw.popular_movies WHERE id = 1003');
    assert.deepEqual({ ...m }, { release_date: null, g: '[28,12]' });
  },
});
