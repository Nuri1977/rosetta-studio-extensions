'use strict';
// End to end against recorded Komga answers (tests/recorded/komgaApi.js, sample
// data written by hand in the shape of Komga's API documentation, not captured
// from a real server): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new book
// and read list, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKomgaApi, ORIGIN } = require('./recorded/komgaApi');
const connector = require('../main');

const api = createKomgaApi();

runRecordedApiSuite({
  name: 'Komga',
  type: 'source-komga',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Komga refused the API key \(Unauthorized\)/,
  streams: ['libraries', 'series', 'books', 'collections', 'read_lists'],
  first: { libraries: 1, series: 2, books: 101, collections: 1, read_lists: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { libraries: 1, series: 2, books: 102, collections: 1, read_lists: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/books' && r.query.get('page') === '1'));
    const [b] = await warehouse("SELECT series_id, pages_count::INTEGER AS pages, release_date::VARCHAR AS d, media_type FROM raw.books WHERE id = 'B102'");
    assert.deepEqual(b, { series_id: 'S2', pages: 24, d: '2020-02-01', media_type: 'application/zip' });
    const [s] = await warehouse("SELECT status, age_rating::INTEGER AS age FROM raw.series WHERE id = 'S1'");
    assert.deepEqual(s, { status: 'ONGOING', age: 12 });
  },
});
