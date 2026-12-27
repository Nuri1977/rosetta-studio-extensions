'use strict';
// End to end against recorded Outline answers (tests/recorded/outlineApi.js,
// sample data written by hand in the shape of Outline's API documentation, not
// captured from a real workspace): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new document and user, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOutlineApi, ORIGIN } = require('./recorded/outlineApi');
const connector = require('../main');

const api = createOutlineApi();

runRecordedApiSuite({
  name: 'Outline',
  type: 'source-outline',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Outline refused the API key \(Authentication error\)/,
  streams: ['collections', 'documents', 'users', 'groups', 'shares'],
  first: { collections: 2, documents: 101, users: 2, groups: 1, shares: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { collections: 2, documents: 102, users: 3, groups: 1, shares: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/documents.list' && r.method === 'POST' && Number(r.body.offset) === 100));
    const [d] = await warehouse("SELECT title, collection_id, parent_document_id, created_by_id, CAST(revision AS INTEGER) AS revision FROM raw.documents WHERE id = 'doc-20'");
    assert.deepEqual(d, { title: 'Page 20', collection_id: 'col-2', parent_document_id: 'doc-1', created_by_id: 'user-1', revision: 20 });
    const [g] = await warehouse('SELECT name, CAST(member_count AS INTEGER) AS m FROM raw.groups');
    assert.deepEqual(g, { name: 'Engineers', m: 2 });
  },
});
