'use strict';
// End to end against recorded PandaDoc answers (tests/recorded/pandadocApi.js,
// sample data written by hand in the shape of PandaDoc's public API v1, not
// captured from a real workspace): check, discover, a first sync of every
// stream into a DuckDB warehouse (three pages of documents, with one 429
// answer on the way), then a voided document, a new draft and a form with one
// more response, and a second sync that reads documents from the last change.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPandadocApi, ORIGIN } = require('./recorded/pandadocApi');
const connector = require('../main');

const api = createPandadocApi();

runRecordedApiSuite({
  name: 'PandaDoc',
  type: 'source-pandadoc',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2026-10-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /PandaDoc refused the API key \(Authentication credentials were not provided\.\)/,
  streams: ['documents', 'templates', 'forms', 'folders', 'members'],
  first: { documents: 240, templates: 3, forms: 1, folders: 2, members: 2 },
  // Documents from the last change saved (that one again, and two changed).
  second: { documents: 3, templates: 3, forms: 1, folders: 2, members: 2 },
  after: async ({ warehouse, n }) => {
    const [d] = await warehouse("SELECT status, name FROM raw.documents WHERE id = 'doc00001'");
    assert.deepEqual(d, { status: 'document.voided', name: 'Proposal 1' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.documents'), 241);
    assert.equal(await n("SELECT count(*) AS n FROM raw.documents WHERE status = 'document.sent'"), 47);
    assert.equal(await n('SELECT responses AS n FROM raw.forms'), 15);
    assert.equal(await n("SELECT count(*) AS n FROM raw.folders WHERE parent_uuid = 'f-1'"), 1);
    assert.match(api.froms[0], /^2026-10-01T00:00:00(\.000)?Z$/);
  },
});
