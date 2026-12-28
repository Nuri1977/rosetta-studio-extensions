'use strict';
// End to end against recorded Open States answers
// (tests/recorded/openstatesApi.js, sample data written by hand in the shape
// of the Open States API v3 documentation, not captured from the real
// service): check, discover, a first sync of the states, the legislators of
// two states (paging) and their bills of the last 90 days with sponsors into
// a DuckDB warehouse, then a changed bill and a new one and a second sync
// that reads bills only from the last update on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenStatesApi, ORIGIN, KEY } = require('./recorded/openstatesApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createOpenStatesApi(today);
const sponsors = (n) => n + Math.ceil(n / 4); // every fourth bill has a cosponsor

runRecordedApiSuite({
  name: 'Open States',
  type: 'source-openstates',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, jurisdictions: 'CA, New York' },
  badConfig: { api_key: 'x', jurisdictions: 'ca' },
  badMessage: /letters, digits and dashes/,
  streams: ['jurisdictions', 'people', 'bills', 'bill_sponsorships'],
  first: { jurisdictions: 52, people: 150, bills: 70, bill_sponsorships: sponsors(45) + sponsors(25) },
  second: { jurisdictions: 52, people: 150, bills: 6, bill_sponsorships: 8 }, // a day back: two bills per state again, plus the changed and the new one
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/people' && r.query.get('jurisdiction') === 'ca' && r.query.get('page') === '3'), 'pages through the legislators');
    assert.ok(requests.some((r) => r.path === '/bills' && r.query.get('include') === 'sponsorships' && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(r.query.get('updated_since'))), 'asks for bills updated since a time');
    assert.equal(await n('SELECT count(*) AS n FROM raw.bills'), 71);
    const [b] = await warehouse("SELECT identifier, chamber, jurisdiction_name, subject FROM raw.bills WHERE id = 'ocd-bill/sample-1-4'");
    assert.deepEqual([b.identifier, b.chamber, b.jurisdiction_name, JSON.parse(b.subject)], ['AB 4', 'upper', 'New York', ['Education']]);
    const [p] = await warehouse("SELECT party, chamber, district FROM raw.people WHERE id = 'ocd-person/sample-0-4'");
    assert.deepEqual({ ...p }, { party: 'Republican', chamber: 'lower', district: '5' });
  },
});
