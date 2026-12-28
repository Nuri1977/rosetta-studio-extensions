'use strict';
// End to end against recorded Harvard Art Museums answers (tests/recorded/harvardArtMuseumsApi.js,
// sample data written by hand in the shape of the API documentation, not
// captured from the real API): check, discover, a first sync of every stream
// into a DuckDB warehouse (two pages of objects through the next links, with
// one rate limit answer on the way), then a changed and a new object and a
// second sync that starts from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHarvardArtMuseumsApi, ORIGIN, KEY } = require('./recorded/harvardArtMuseumsApi');
const connector = require('../main');

const api = createHarvardArtMuseumsApi();

runRecordedApiSuite({
  name: 'Harvard Art Museums',
  type: 'source-harvard-art-museums',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, classification: 'Paintings|Drawings', start_date: '2026-01-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Harvard Art Museums refused the API key/,
  streams: ['objects', 'people', 'exhibitions', 'galleries'],
  first: { objects: 3, people: 1, exhibitions: 1, galleries: 2 },
  second: { objects: 3, people: 1, exhibitions: 1, galleries: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/object' && r.query.get('page') === '2'), 'follows the next link');
    assert.ok(requests.some((r) => r.path === '/object' && r.query.get('q') === 'lastupdate:>=2026-12-01'), 'goes on from the saved day');
    const [o] = await warehouse("SELECT count(*)::INT AS n, max(lastupdate)::VARCHAR AS u FROM raw.objects");
    assert.deepEqual({ ...o }, { n: 4, u: '2026-12-21 09:10:00+00' });
    const [p] = await warehouse("SELECT people, title FROM raw.objects WHERE objectid = 102");
    assert.deepEqual({ people: JSON.parse(p.people), title: p.title }, { people: ['Jane Doe'], title: 'Made-up Portrait' });
  },
});
