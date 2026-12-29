'use strict';
// End to end against recorded USAspending answers
// (tests/recorded/usaspendingApi.js, sample data written by hand in the shape
// of the USAspending API documentation, not captured from the real service):
// check, discover, a first sync into a DuckDB warehouse (week windows, paging,
// and one rate limit answer on the way), then a changed and a new award and
// a second, incremental sync from the last change day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUsaApi, ORIGIN } = require('./recorded/usaspendingApi');
const connector = require('../main');

const DAY = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createUsaApi(today);

runRecordedApiSuite({
  name: 'USAspending',
  type: 'source-usaspending',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { award_type: 'contracts', agency: 'Department of Sample', start_date: new Date(today - 30 * DAY).toISOString().slice(0, 10) },
  badConfig: { award_type: 'gifts' },
  badMessage: /contracts, idvs, grants/,
  streams: ['awards', 'agencies', 'states'],
  first: { awards: 250, agencies: 2, states: 3 },
  second: { awards: 52, agencies: 2, states: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/search/spending_by_award/' && r.body.page === 2), 'reads a second page');
    assert.equal(await n('SELECT count(*) AS n FROM raw.awards'), 251);
    const [a] = await warehouse("SELECT award_id, award_amount, award_type, (naics->>'code') AS naics, place_of_performance_state FROM raw.awards WHERE generated_internal_id = 'CONT_AWD_SAMPLE3_9700'");
    assert.deepEqual({ ...a }, { award_id: 'SAMPLE00003', award_amount: 10301.5, award_type: 'DEFINITIVE CONTRACT', naics: '541512', place_of_performance_state: 'VA' });
  },
});
