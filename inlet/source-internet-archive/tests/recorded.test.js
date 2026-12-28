'use strict';
// End to end against recorded Internet Archive answers
// (tests/recorded/internet-archiveApi.js, sample data written by hand in the
// shape of the Internet Archive scrape and metadata API documentation, not
// captured from the real service): check, discover, a first sync of the
// items of a collection added in the last 100 days and their files into a
// DuckDB warehouse (paging by cursor), then new items and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createInternetArchiveApi, ORIGIN, DAY } = require('./recorded/internet-archiveApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createInternetArchiveApi(today);
const start = new Date(today - 100 * DAY).toISOString().slice(0, 10);

runRecordedApiSuite({
  name: 'Internet Archive',
  type: 'source-internet-archive',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { query: 'collection:samplecollection', start_date: start, lookback_days: 2, include_files: true },
  badConfig: { query: 'collection:nothing-here' },
  badMessage: /did not take the search/,
  streams: ['items', 'item_files'],
  first: { items: 1001, item_files: 2002 },
  second: { items: 41, item_files: 2042 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/services/search/v1/scrape' && r.query.get('cursor') && r.query.get('q') === `(collection:samplecollection) AND addeddate:[${start} TO null]`), 'pages with the cursor and filters by the added date');
    const [i] = await warehouse("SELECT title, creator, year, mediatype FROM raw.items WHERE identifier = 'sample-item-1100'");
    assert.equal(i.title, 'Sample Item 1100');
    assert.deepEqual(JSON.parse(i.creator), ['Sample Author', 'Other Author']);
    assert.equal(i.year, 1950n);
    assert.equal(await n("SELECT count(*) AS n FROM raw.item_files WHERE format = 'Text PDF' AND size = 204800"), 1021);
  },
});
