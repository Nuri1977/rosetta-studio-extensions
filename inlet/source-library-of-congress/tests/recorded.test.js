'use strict';
// End to end against recorded loc.gov answers
// (tests/recorded/libraryOfCongressApi.js, sample data written by hand in the
// shape of the loc.gov JSON API documentation, not captured from the real
// API): check, discover, a first sync of both streams into a DuckDB warehouse
// over pages of two, then a new item and a second sync. Needs
// INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLibraryOfCongressApi, ORIGIN } = require('./recorded/libraryOfCongressApi');
const connector = require('../main');

const api = createLibraryOfCongressApi();

runRecordedApiSuite({
  name: 'Library of Congress',
  type: 'source-library-of-congress',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { query: 'baseball', collection: 'Demo Cards' },
  badConfig: { collection: 'no-such-collection' },
  badMessage: /loc.gov has no collection or format named no-such-collection/,
  streams: ['items', 'collections'],
  first: { items: 3, collections: 1 },
  second: { items: 4, collections: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/collections/demo-cards/' && r.query.get('sp') === '2'), 'reads the collection and follows the next page');
    assert.ok(requests.every((r) => r.query.get('fo') === 'json'), 'asks for JSON every time');
    const [i] = await warehouse("SELECT title, digitized, subject FROM raw.items WHERE id = 'http://www.loc.gov/item/20264/'");
    assert.deepEqual({ ...i, subject: JSON.parse(i.subject) }, { title: 'Card four', digitized: true, subject: ['baseball', 'cards'] });
    const [c] = await warehouse('SELECT title, items_count FROM raw.collections');
    assert.deepEqual({ ...c }, { title: 'Demo Cards', items_count: 3n });
  },
});
