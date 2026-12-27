'use strict';
// End to end against recorded Lidarr answers (tests/recorded/lidarrApi.js,
// sample data written by hand in the shape of Lidarr's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// artist, album, history event and tag, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLidarrApi, ORIGIN } = require('./recorded/lidarrApi');
const connector = require('../main');

const api = createLidarrApi();

runRecordedApiSuite({
  name: 'Lidarr',
  type: 'source-lidarr',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Lidarr refused the API key/,
  streams: ['artists', 'albums', 'history', 'queue', 'quality_profiles', 'tags'],
  first: { artists: 3, albums: 3, history: 101, queue: 1, quality_profiles: 1, tags: 2 },
  // History reads newest first and stops at the saved date; the rest is read whole.
  second: { artists: 4, albums: 4, history: 2, queue: 1, quality_profiles: 1, tags: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/history' && r.query.get('page') === '2'));
    const [a] = await warehouse('SELECT artist_id::INTEGER AS artist, title, monitored, duration::INTEGER AS duration FROM raw.albums WHERE id = 13');
    assert.deepEqual(a, { artist: 3, title: 'Album 3', monitored: false, duration: 2400003 });
    const [h] = await warehouse('SELECT COUNT(*)::INTEGER AS n, MAX(id)::INTEGER AS last FROM raw.history');
    assert.deepEqual(h, { n: 102, last: 102 });
  },
});
