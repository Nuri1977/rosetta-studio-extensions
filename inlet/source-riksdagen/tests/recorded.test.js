'use strict';
// End to end against a recorded Riksdagen open data API
// (tests/recorded/riksdagenApi.js, sample data written by hand in the shape
// of the documented API, not captured from the real service): check,
// discover, a first sync into a DuckDB warehouse (with next pages, and a page
// of one document given as an object), then a new motion and a second sync
// that asks only from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRiksdagenApi, ORIGIN } = require('./recorded/riksdagenApi');
const connector = require('../main');

const api = createRiksdagenApi();

runRecordedApiSuite({
  name: 'Riksdagen open data',
  type: 'source-riksdagen',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { document_types: 'mot, prop', start_date: '2026-12-01', session: '2025/26' },
  streams: ['documents', 'members', 'speeches'],
  first: { documents: 4, members: 1, speeches: 2 },
  second: { documents: 2, members: 1, speeches: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT dok_id, date::VARCHAR AS d, html_url FROM raw.documents WHERE document_type = 'mot' ORDER BY d");
    assert.equal(rows.length, 4);
    assert.deepEqual(rows.at(-1), { dok_id: 'HD023004', d: '2026-12-22', html_url: 'https://data.riksdagen.se/dokument/HD023004.html' });
  },
});
