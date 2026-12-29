'use strict';
// End to end against recorded Cleveland Museum of Art answers
// (tests/recorded/cleveland-artApi.js, sample data written by hand in the
// shape of the Open Access API documentation, not captured from the real
// service): check, discover, a first sync of the open access paintings into
// a DuckDB warehouse, then new artworks and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createClevelandArtApi, ORIGIN } = require('./recorded/cleveland-artApi');
const connector = require('../main');

const api = createClevelandArtApi();

runRecordedApiSuite({
  name: 'Cleveland Museum of Art',
  type: 'source-cleveland-art',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { open_access_only: true },
  streams: ['artworks', 'creators', 'exhibitions'],
  first: { artworks: 2134, creators: 40, exhibitions: 9 },
  second: { artworks: 2135, creators: 40, exhibitions: 9 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/artworks/' && r.query.get('skip') === '2000' && r.query.get('cc0') === '1'), 'reads the third page of open access works');
    assert.equal(await n("SELECT count(*) AS n FROM raw.artworks WHERE share_license_status <> 'CC0'"), 0);
    const [a] = await warehouse('SELECT title, type, image_url, creation_date_latest FROM raw.artworks WHERE id = 90007');
    assert.deepEqual({ ...a }, { title: 'Sample Work 7', type: 'Painting', image_url: 'https://openaccess-cdn.clevelandart.org/1999.7/1999.7_web.jpg', creation_date_latest: 1891n });
  },
});
