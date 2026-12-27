'use strict';
// End to end against recorded Readwise answers (tests/recorded/readwiseApi.js,
// sample data written by hand in the shape of the Readwise and Reader API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new highlight and an archived document, and an incremental
// sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createReadwiseApi, ORIGIN } = require('./recorded/readwiseApi');
const connector = require('../main');

const api = createReadwiseApi();

runRecordedApiSuite({
  name: 'Readwise',
  type: 'source-readwise',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} ` },
  badConfig: { access_token: 'wrong' },
  badMessage: /Readwise refused the access token \(Invalid token\.\)/,
  streams: ['books', 'highlights', 'documents'],
  first: { books: 12, highlights: 1048, documents: 150 },
  // Only what changed after the saved cursors.
  second: { books: 1, highlights: 1, documents: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/highlights/' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/api/v3/list/' && r.query.get('pageCursor') === '100'));
    assert.ok(requests.some((r) => r.path === '/api/v2/highlights/' && r.query.get('updated__gt')));
    const [d] = await warehouse("SELECT location, reading_progress FROM raw.documents WHERE id = '01gw000002'");
    assert.deepEqual({ ...d }, { location: 'archive', reading_progress: 1 });
    assert.equal(await n('SELECT num_highlights AS n FROM raw.books WHERE id = 1'), 5);
    assert.equal(await n('SELECT count(*) AS n FROM raw.highlights'), 1049);
  },
});
