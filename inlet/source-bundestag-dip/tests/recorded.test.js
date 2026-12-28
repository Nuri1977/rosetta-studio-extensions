'use strict';
// End to end against a recorded Bundestag DIP API
// (tests/recorded/bundestagDipApi.js, sample data written by hand in the
// shape of the documented API, not captured from the real service): check,
// discover, a first sync into a DuckDB warehouse (with a second cursor page
// of proceedings), then a new printed paper and a second sync that asks only
// for what changed since the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBundestagDipApi, ORIGIN } = require('./recorded/bundestagDipApi');
const connector = require('../main');

const api = createBundestagDipApi();

runRecordedApiSuite({
  name: 'Bundestag DIP',
  type: 'source-bundestag-dip',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: 'test-key', start_date: '2026-12-01', electoral_term: 21 },
  streams: ['proceedings', 'printed_papers', 'plenary_minutes', 'persons'],
  first: { proceedings: 101, printed_papers: 1, plenary_minutes: 1, persons: 1 },
  second: { proceedings: 10, printed_papers: 2, plenary_minutes: 1, persons: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT document_number, paper_type, publisher FROM raw.printed_papers ORDER BY id");
    assert.deepEqual(rows, [{ document_number: '21/1234', paper_type: 'Gesetzentwurf', publisher: 'BT' }, { document_number: '21/1300', paper_type: 'Antrag', publisher: 'BT' }]);
  },
});
