'use strict';
// End to end against recorded Audiobookshelf answers
// (tests/recorded/audiobookshelfApi.js, sample data written by hand in the
// shape of its API documentation, not captured from a real server): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new book, session and progress entry,
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAudiobookshelfApi, ORIGIN } = require('./recorded/audiobookshelfApi');
const connector = require('../main');

const api = createAudiobookshelfApi();

runRecordedApiSuite({
  name: 'Audiobookshelf',
  type: 'source-audiobookshelf',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Audiobookshelf refused the API key/,
  streams: ['libraries', 'library_items', 'authors', 'collections', 'listening_sessions', 'media_progress'],
  first: { libraries: 2, library_items: 102, authors: 1, collections: 1, listening_sessions: 101, media_progress: 1 },
  // Sessions read newest first and stop at the saved time; the rest is read whole.
  second: { libraries: 2, library_items: 103, authors: 1, collections: 1, listening_sessions: 2, media_progress: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/libraries/lib_1/items' && r.query.get('page') === '1'));
    const [i] = await warehouse("SELECT title, author_name, library_id, num_chapters::INTEGER AS ch, strftime(added_at, '%Y-%m-%d %H:%M') AS added FROM raw.library_items WHERE id = 'li_1'");
    assert.deepEqual(i, { title: 'Book 1', author_name: 'Author A', library_id: 'lib_1', ch: 10, added: '2026-10-01 08:01' });
    const [s] = await warehouse('SELECT COUNT(*)::INTEGER AS n FROM raw.listening_sessions');
    assert.deepEqual(s, { n: 102 });
    const [a] = await warehouse('SELECT library_id FROM raw.authors');
    assert.deepEqual(a, { library_id: 'lib_1' });
  },
});
