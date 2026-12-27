'use strict';
// End to end against recorded PhotoPrism answers (tests/recorded/photoprismApi.js,
// sample data written by hand in the shape of PhotoPrism's API documentation,
// not captured from a real library): check, discover, a first sync of every
// stream into a DuckDB warehouse (three pages of photos, with one 503 answer
// on the way), then a new photo and a renamed one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPhotoprismApi, ORIGIN } = require('./recorded/photoprismApi');
const connector = require('../main');

const api = createPhotoprismApi();

runRecordedApiSuite({
  name: 'PhotoPrism',
  type: 'source-photoprism',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /PhotoPrism refused the app password \(Unauthorized\)/,
  streams: ['photos', 'albums', 'folders', 'labels', 'people'],
  first: { photos: 1030, albums: 2, folders: 1, labels: 2, people: 1 },
  // Every stream is read whole each time.
  second: { photos: 1031, albums: 2, folders: 1, labels: 2, people: 1 },
  after: async ({ warehouse, n }) => {
    const [p] = await warehouse('SELECT title, camera_model, fnumber, place_city, taken_at_local FROM raw.photos WHERE uid = \'pqr0000000000001\'');
    assert.deepEqual(p, { title: 'Lake at dawn', camera_model: 'X100', fnumber: 2.8, place_city: 'Ohrid', taken_at_local: '2026-08-02T10:30:00Z' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.photos WHERE type = 'video'"), 51);
    assert.equal(await n("SELECT count(*) AS n FROM raw.folders WHERE path = '2026/08'"), 1);
  },
});
