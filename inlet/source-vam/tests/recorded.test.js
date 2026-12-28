'use strict';
// End to end against recorded V&A Collections answers
// (tests/recorded/vamApi.js, sample data written by hand in the shape of the
// V&A Collections API documentation, not captured from the real service):
// check, discover, a first sync into a DuckDB warehouse (three pages, and
// one rate limit answer on the way), then a new object and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createVamApi, ORIGIN } = require('./recorded/vamApi');
const connector = require('../main');

const api = createVamApi();

runRecordedApiSuite({
  name: 'V&A Collections',
  type: 'source-vam',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { query: 'teapot', with_images: true, system_numbers: 'o100003, O100004' },
  badConfig: { with_images: true },
  badMessage: /search, an object type or a maker/,
  streams: ['objects', 'object_details', 'facets'],
  first: { objects: 230, object_details: 2, facets: 6 },
  second: { objects: 231, object_details: 2, facets: 6 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/objects/search' && r.query.get('page') === '3' && r.query.get('images_exist') === 'true'), 'reads the third page with the image filter');
    assert.equal(await n("SELECT count(*) AS n FROM raw.objects WHERE on_display"), 116);
    const [o] = await warehouse("SELECT title, maker, place, location FROM raw.objects WHERE system_number = 'O100003'");
    assert.deepEqual({ ...o }, { title: 'Sample teapot 3', maker: 'Sample Pottery', place: 'Staffordshire', location: 'Ceramics, Room 136' });
    const [d] = await warehouse("SELECT credit_line, materials_and_techniques FROM raw.object_details WHERE system_number = 'O100004'");
    assert.equal(d.materials_and_techniques, 'Earthenware, glazed');
  },
});
