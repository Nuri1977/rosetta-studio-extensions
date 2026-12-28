'use strict';
// End to end against recorded UK Parliament Members and Bills APIs
// (tests/recorded/ukParliamentApi.js, sample data written by hand in the shape
// of the documented APIs, not captured from the real APIs): check, discover, a
// first sync into a DuckDB warehouse (members over two pages), then a changed
// bill and a new one and a second sync that stops paging at the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUkParliamentApi, MEMBERS, BILLS } = require('./recorded/ukParliamentApi');
const connector = require('../main');

const api = createUkParliamentApi();

runRecordedApiSuite({
  name: 'UK Parliament',
  type: 'source-uk-parliament',
  connector,
  api: { origins: { [MEMBERS]: api.members, [BILLS]: api.bills }, advance: api.advance },
  config: { house: 'Both', current_only: true, start_date: '2026-12-01' },
  streams: ['members', 'parties', 'bills'],
  first: { members: 24, parties: 3, bills: 4 },
  second: { members: 24, parties: 3, bills: 3 },
  after: async ({ warehouse }) => {
    const [b] = await warehouse("SELECT current_stage, last_update::VARCHAR AS u FROM raw.bills WHERE bill_id = 3903 ORDER BY u DESC LIMIT 1");
    assert.deepEqual({ ...b }, { current_stage: 'Committee stage', u: '2026-12-20 14:00:00+00' });
    const [m] = await warehouse("SELECT house, party_abbreviation AS p, membership_from AS f FROM raw.members WHERE id = 5000 LIMIT 1");
    assert.deepEqual({ ...m }, { house: 'Lords', p: 'DLab', f: 'Life peer' });
  },
});
