'use strict';
// End to end against recorded Mayan EDMS answers (tests/recorded/mayanApi.js,
// sample data written by hand in the shape of Mayan EDMS's API v4, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (three pages of documents, with one 503 answer on
// the way), then a new document and a renamed one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMayanApi, ORIGIN } = require('./recorded/mayanApi');
const connector = require('../main');

const api = createMayanApi();

runRecordedApiSuite({
  name: 'Mayan EDMS',
  type: 'source-mayan-edms',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v4/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Mayan EDMS refused the token \(Invalid token\.\)/,
  streams: ['documents', 'document_types', 'cabinets', 'tags', 'metadata_types', 'users'],
  first: { documents: 215, document_types: 2, cabinets: 2, tags: 3, metadata_types: 1, users: 2 },
  // Every stream is read whole each time.
  second: { documents: 216, document_types: 2, cabinets: 2, tags: 3, metadata_types: 1, users: 2 },
  after: async ({ warehouse, n }) => {
    const [d] = await warehouse('SELECT label, document_type_label AS t, mimetype, size::INTEGER AS size FROM raw.documents WHERE id = 1');
    assert.deepEqual(d, { label: 'invoice-1-paid.pdf', t: 'Invoice', mimetype: 'application/pdf', size: 20001 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.cabinets WHERE full_path = 'Finance / 2026' AND parent_id = 1"), 1);
  },
});
