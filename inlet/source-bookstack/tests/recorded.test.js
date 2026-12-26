'use strict';
// End to end against recorded BookStack answers (tests/recorded/bookstackApi.js,
// sample data written by hand in the shape of BookStack's API documentation,
// not captured from a real wiki): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a renamed page and a new book, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBookstackApi, ORIGIN } = require('./recorded/bookstackApi');
const connector = require('../main');

const api = createBookstackApi();

runRecordedApiSuite({
  name: 'BookStack',
  type: 'source-bookstack',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/ `, token_id: ` ${api.id} `, token_secret: api.secret },
  badConfig: { base_url: ORIGIN, token_id: 'x', token_secret: 'wrong' },
  badMessage: /BookStack refused the token \(The provided token is not valid\)/,
  streams: ['shelves', 'books', 'chapters', 'pages', 'attachments'],
  first: { shelves: 1, books: 3, chapters: 4, pages: 620, attachments: 1 },
  // Only what changed since the saved cursor (the last record again, as the filter is gte).
  second: { shelves: 1, books: 2, chapters: 1, pages: 2, attachments: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/pages' && r.query.get('offset') === '500' && r.query.get('count') === '500'));
    assert.ok(requests.some((r) => r.path === '/api/pages' && /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(r.query.get('filter[updated_at:gte]') || '')));
    const [p] = await warehouse('SELECT name, editor, draft FROM raw.pages WHERE id = 5');
    assert.deepEqual(p, { name: 'Renamed', editor: 'wysiwyg', draft: false });
    assert.equal(await n('SELECT count(*) AS n FROM raw.books'), 4);
  },
});
