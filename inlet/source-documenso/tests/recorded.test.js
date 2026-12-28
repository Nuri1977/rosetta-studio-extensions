'use strict';
// End to end against recorded Documenso answers (tests/recorded/documensoApi.js,
// sample data written by hand in the shape of Documenso's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new document and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDocumensoApi, ORIGIN } = require('./recorded/documensoApi');
const connector = require('../main');

const api = createDocumensoApi();

runRecordedApiSuite({
  name: 'Documenso',
  type: 'source-documenso',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} `, base_url: '' },
  badConfig: { api_token: 'wrong' },
  badMessage: /Documenso refused the API token \(Unauthorized\)/,
  streams: ['documents', 'document_recipients', 'templates'],
  first: { documents: 52, document_recipients: 3, templates: 2 },
  // No incremental reads: every stream is read whole again, with the new document.
  second: { documents: 53, document_recipients: 4, templates: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/documents' && r.query.get('page') === '2'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.documents WHERE status = 'COMPLETED' AND completed_at IS NOT NULL"), 17);
    const [r] = await warehouse('SELECT document_id::INT AS d, role, signing_order::INT AS o FROM raw.document_recipients WHERE id = 2');
    assert.deepEqual({ ...r }, { d: 1, role: 'CC', o: 2 });
    const [t] = await warehouse('SELECT type, title FROM raw.templates WHERE id = 101');
    assert.deepEqual({ ...t }, { type: 'PUBLIC', title: 'Template 1' });
  },
});
