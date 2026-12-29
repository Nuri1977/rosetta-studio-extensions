'use strict';
// End to end against recorded Unsplash answers (tests/recorded/unsplashApi.js,
// sample data written by hand in the shape of the Unsplash API documentation,
// not captured from the real API): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer and two pages of
// photos on the way), then a new photo and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUnsplashApi, ORIGIN } = require('./recorded/unsplashApi');
const connector = require('../main');

const api = createUnsplashApi();

runRecordedApiSuite({
  name: 'Unsplash',
  type: 'source-unsplash',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_key: ' us-key ', username: '@ohrid_light' },
  badConfig: { access_key: 'wrong', username: 'ohrid_light' },
  badMessage: /Unsplash refused the access key/,
  streams: ['user', 'photos', 'collections', 'topics'],
  first: { user: 1, photos: 31, collections: 1, topics: 1 },
  second: { user: 1, photos: 32, collections: 1, topics: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/users/ohrid_light/photos' && r.query.get('page') === '2'), 'follows the Link header');
    const [u] = await warehouse('SELECT total_photos::INT AS t, portfolio_url FROM raw."user"');
    assert.deepEqual({ ...u }, { t: 32, portfolio_url: 'https://example.com' });
    const [p] = await warehouse("SELECT description, url FROM raw.photos WHERE id = 'ph0'");
    assert.deepEqual({ ...p }, { description: 'Lake at dawn', url: 'https://unsplash.com/photos/photo-0' });
  },
});
