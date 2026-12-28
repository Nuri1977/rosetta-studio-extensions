'use strict';
// End to end against recorded Art Institute of Chicago answers
// (tests/recorded/art-institute-of-chicagoApi.js, sample data written by hand
// in the shape of the museum's API documentation, not captured from the real
// service): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a newly updated
// artwork and a second, incremental sync. The artworks are built around
// today, so the windows are the same whenever the test runs.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAicApi, ORIGIN } = require('./recorded/art-institute-of-chicagoApi');
const connector = require('../main');

const DAY = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createAicApi(today);

runRecordedApiSuite({
  name: 'Art Institute of Chicago',
  type: 'source-art-institute-of-chicago',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { contact: ' data team ', public_domain_only: true, start_date: new Date(today - 25 * DAY).toISOString().slice(0, 10) },
  streams: ['artworks', 'artists', 'exhibitions'],
  first: { artworks: 195, artists: 120, exhibitions: 8 },
  second: { artworks: 14, artists: 120, exhibitions: 8 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.every((r) => r.headers['aic-user-agent'] === 'Rosetta Inlet (data team)'), 'sends the AIC-User-Agent header');
    assert.ok(requests.some((r) => r.path === '/api/v1/artists' && r.query.get('page') === '2'), 'pages artists by number');
    assert.equal(await n('SELECT count(*) AS n FROM raw.artworks WHERE NOT is_public_domain'), 0);
    const [a] = await warehouse('SELECT artist_title, classification_titles, gallery_title, date_start FROM raw.artworks WHERE id = 100002');
    assert.deepEqual({ ...a, classification_titles: JSON.parse(a.classification_titles) }, { artist_title: 'Sample Artist 2', classification_titles: ['oil painting'], gallery_title: 'Gallery 240', date_start: 1888n });
  },
});
