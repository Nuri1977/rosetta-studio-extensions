'use strict';
// End to end against a recorded CourtListener REST API v4
// (tests/recorded/courtlistenerApi.js, sample data written by hand in the
// shape of the documented API, not captured from the real service): check,
// discover, a first sync into a DuckDB warehouse (with a second page of
// dockets), then a docket changed and a second sync that asks only for what
// changed since the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCourtlistenerApi, ORIGIN } = require('./recorded/courtlistenerApi');
const connector = require('../main');

const api = createCourtlistenerApi();

runRecordedApiSuite({
  name: 'CourtListener',
  type: 'source-courtlistener',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: 'test-token', courts: 'SCOTUS', start_date: '2026-09-01' },
  streams: ['courts', 'dockets', 'clusters', 'opinions'],
  first: { courts: 2, dockets: 3, clusters: 1, opinions: 1 },
  second: { courts: 2, dockets: 1, clusters: 1, opinions: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT id, court_id, date_argued::VARCHAR AS a FROM raw.dockets ORDER BY id");
    assert.equal(rows.length, 3);
    assert.deepEqual(rows[1], { id: 7002n, court_id: 'scotus', a: '2027-01-12' });
  },
});
