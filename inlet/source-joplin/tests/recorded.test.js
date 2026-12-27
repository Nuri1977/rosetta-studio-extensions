'use strict';
// End to end against recorded Joplin answers (tests/recorded/joplinApi.js,
// sample data written by hand in the shape of Joplin's Data API documentation,
// not captured from a real app): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// tagged note and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJoplinApi, ORIGIN } = require('./recorded/joplinApi');
const connector = require('../main');

const api = createJoplinApi();

runRecordedApiSuite({
  name: 'Joplin',
  type: 'source-joplin',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Joplin refused the token/,
  streams: ['notes', 'folders', 'tags', 'note_tags', 'resources'],
  first: { notes: 3, folders: 1, tags: 2, note_tags: 2, resources: 1 },
  // Every stream is read whole each time.
  second: { notes: 4, folders: 1, tags: 2, note_tags: 3, resources: 1 },
  after: async ({ warehouse }) => {
    const [n] = await warehouse("SELECT title, is_todo, strftime(todo_due, '%Y-%m-%dT%H:%M:%S') AS due, body LIKE '# Note 2%' AS has_body FROM raw.notes WHERE title = 'Note 2'");
    assert.deepEqual(n, { title: 'Note 2', is_todo: true, due: '2026-12-30T10:00:00', has_body: true });
    const [t] = await warehouse("SELECT count(*)::INTEGER AS n FROM raw.note_tags nt JOIN raw.tags t ON t.id = nt.tag_id WHERE t.title = 'urgent'");
    assert.deepEqual(t, { n: 2 });
  },
});
