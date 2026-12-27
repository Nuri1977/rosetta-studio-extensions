'use strict';
// End to end against recorded Monica answers (tests/recorded/monicaApi.js,
// sample data written by hand in the shape of Monica's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// contact, a changed contact and a new tag, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMonicaApi, ORIGIN } = require('./recorded/monicaApi');
const connector = require('../main');

const api = createMonicaApi();

runRecordedApiSuite({
  name: 'Monica',
  type: 'source-monica',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Monica refused the token \(Unauthenticated\.\)/,
  streams: ['contacts', 'activities', 'notes', 'reminders', 'tasks', 'calls', 'tags'],
  first: { contacts: 101, activities: 1, notes: 2, reminders: 1, tasks: 1, calls: 1, tags: 1 },
  // Contacts read newest change first and stop at the saved one (the record at
  // the saved time comes again); the rest is read whole.
  second: { contacts: 3, activities: 1, notes: 2, reminders: 1, tasks: 1, calls: 1, tags: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/contacts' && r.query.get('page') === '2' && r.query.get('sort') === '-updated_at'));
    const [c] = await warehouse("SELECT hash_id, first_name, is_starred, information->>'$.career.job' AS job FROM raw.contacts WHERE id = 1");
    assert.deepEqual(c, { hash_id: 'h:1', first_name: 'First1', is_starred: true, job: 'Engineer' });
    const [n] = await warehouse('SELECT contact_id::INTEGER AS c, body FROM raw.notes WHERE id = 1');
    assert.deepEqual(n, { c: 1, body: 'Likes tea.' });
    const [k] = await warehouse('SELECT COUNT(*)::INTEGER AS n FROM raw.contacts');
    assert.deepEqual(k, { n: 102 });
  },
});
