'use strict';
// End to end against recorded LinkAce answers (tests/recorded/linkaceApi.js,
// sample data written by hand in the shape of LinkAce's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// link and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLinkaceApi, ORIGIN } = require('./recorded/linkaceApi');
const connector = require('../main');

const api = createLinkaceApi();

runRecordedApiSuite({
  name: 'LinkAce',
  type: 'source-linkace',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v2/`, token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /LinkAce refused the API token/,
  streams: ['links', 'lists', 'tags', 'link_notes'],
  first: { links: 2, lists: 2, tags: 3, link_notes: 1 },
  // Every stream is read whole each time.
  second: { links: 3, lists: 2, tags: 3, link_notes: 1 },
  after: async ({ warehouse }) => {
    const [l] = await warehouse("SELECT title, visibility::INTEGER AS v, strftime(updated_at, '%Y-%m-%dT%H:%M:%S') AS t FROM raw.links WHERE id = 3");
    assert.deepEqual(l, { title: 'Site 3', v: 1, t: '2026-12-22T08:00:00' });
    const [n] = await warehouse('SELECT link_id::INTEGER AS link_id, note FROM raw.link_notes');
    assert.deepEqual(n, { link_id: 1, note: 'Read section 2' });
  },
});
