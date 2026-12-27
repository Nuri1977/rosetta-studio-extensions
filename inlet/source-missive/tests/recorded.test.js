'use strict';
// End to end against recorded Missive answers (tests/recorded/missiveApi.js,
// sample data written by hand in the shape of Missive's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and a busier conversation and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMissiveApi, ORIGIN } = require('./recorded/missiveApi');
const connector = require('../main');

const api = createMissiveApi();

runRecordedApiSuite({
  name: 'Missive',
  type: 'source-missive',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Missive refused the API token \(Invalid token\)/,
  streams: ['organizations', 'contact_books', 'contacts', 'conversations', 'responses'],
  first: { organizations: 1, contact_books: 2, contacts: 234, conversations: 130, responses: 1 },
  second: { organizations: 1, contact_books: 2, contacts: 234, conversations: 131, responses: 1 },
  after: async ({ n, warehouse, requests }) => {
    const cv = requests.filter((r) => r.path === '/v1/conversations');
    assert.ok(cv.some((r) => r.query.get('until') === String(1767225600 + 80 * 3600 + 600)), 'pages with until set to the oldest conversation of the page');
    assert.ok(requests.some((r) => r.path === '/v1/contacts' && r.query.get('contact_book') === 'cb-1' && r.query.get('offset') === '200'), 'pages through the contacts of a book');
    const [c] = await warehouse("SELECT messages_count::INT AS m, team_name AS t, strftime(last_activity_at, '%Y-%m-%d') AS d FROM raw.conversations WHERE id = 'cv-3'");
    assert.deepEqual({ ...c }, { m: 9, t: 'Support', d: '2026-02-11' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE contact_book_id = 'cb-2'"), 4);
  },
});
