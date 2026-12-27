'use strict';
// End to end against recorded Radarr answers (tests/recorded/radarrApi.js,
// sample data written by hand in the shape of Radarr's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// movie, history event and tag, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRadarrApi, ORIGIN } = require('./recorded/radarrApi');
const connector = require('../main');

const api = createRadarrApi();

runRecordedApiSuite({
  name: 'Radarr',
  type: 'source-radarr',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Radarr refused the API key/,
  streams: ['movies', 'history', 'queue', 'quality_profiles', 'tags'],
  first: { movies: 3, history: 101, queue: 1, quality_profiles: 1, tags: 2 },
  // History reads newest first and stops at the saved date; the rest is read whole.
  second: { movies: 4, history: 2, queue: 1, quality_profiles: 1, tags: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v3/history' && r.query.get('page') === '2'));
    const [m] = await warehouse('SELECT title, tmdb_id::INTEGER AS tmdb_id, has_file, size_on_disk FROM raw.movies WHERE id = 1');
    assert.deepEqual(m, { title: 'Movie 1', tmdb_id: 1001, has_file: true, size_on_disk: 4500000000 });
    const [h] = await warehouse('SELECT COUNT(*)::INTEGER AS n, MAX(id)::INTEGER AS last FROM raw.history');
    assert.deepEqual(h, { n: 102, last: 102 });
  },
});
