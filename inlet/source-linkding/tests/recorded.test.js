'use strict';
// End to end against recorded linkding answers (tests/recorded/linkdingApi.js,
// sample data written by hand in the shape of linkding's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// changed bookmark and a new one, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLinkdingApi, ORIGIN } = require('./recorded/linkdingApi');
const connector = require('../main');

const api = createLinkdingApi();

runRecordedApiSuite({
  name: 'linkding',
  type: 'source-linkding',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, server_url: `${ORIGIN}/api/` },
  badConfig: { api_token: 'wrong', server_url: ORIGIN },
  badMessage: /linkding refused the API token \(Invalid token\.\)/,
  streams: ['bookmarks', 'archived_bookmarks', 'tags'],
  first: { bookmarks: 130, archived_bookmarks: 12, tags: 4 },
  // Bookmarks from the saved cursor (the last one again); tags whole.
  second: { bookmarks: 3, archived_bookmarks: 1, tags: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/bookmarks/' && r.query.get('offset') === '100'));
    assert.ok(requests.some((r) => r.path === '/api/bookmarks/' && r.query.get('modified_since')));
    const [b] = await warehouse('SELECT unread, tag_names FROM raw.bookmarks WHERE id = 10');
    assert.equal(b.unread, false);
    assert.deepEqual(JSON.parse(b.tag_names), ['dev', 'news']);
    assert.equal(await n('SELECT count(*) AS n FROM raw.archived_bookmarks WHERE is_archived'), 12);
    assert.equal(await n('SELECT count(*) AS n FROM raw.bookmarks'), 131);
  },
});
