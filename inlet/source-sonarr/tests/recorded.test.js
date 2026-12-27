'use strict';
// End to end against recorded Sonarr answers (tests/recorded/sonarrApi.js,
// sample data written by hand in the shape of Sonarr's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// series, history event and tag, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSonarrApi, ORIGIN } = require('./recorded/sonarrApi');
const connector = require('../main');

const api = createSonarrApi();

runRecordedApiSuite({
  name: 'Sonarr',
  type: 'source-sonarr',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Sonarr refused the API key/,
  streams: ['series', 'episodes', 'history', 'queue', 'quality_profiles', 'tags'],
  first: { series: 3, episodes: 6, history: 101, queue: 1, quality_profiles: 1, tags: 2 },
  // History reads newest first and stops at the saved date; the rest is read whole
  // (episodes once for each series).
  second: { series: 4, episodes: 8, history: 2, queue: 1, quality_profiles: 1, tags: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v3/history' && r.query.get('page') === '2'));
    const [e] = await warehouse('SELECT series_id::INTEGER AS s, title, has_file, air_date::VARCHAR AS d FROM raw.episodes WHERE id = 201');
    assert.deepEqual(e, { s: 2, title: 'Episode 1', has_file: true, d: '2010-01-05' });
    const [h] = await warehouse('SELECT COUNT(*)::INTEGER AS n, MAX(id)::INTEGER AS last FROM raw.history');
    assert.deepEqual(h, { n: 102, last: 102 });
  },
});
