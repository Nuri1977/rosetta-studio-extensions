'use strict';
// End to end against recorded Companies House answers
// (tests/recorded/companies-houseApi.js, sample data written by hand in the
// shape of the Companies House public data API documentation, not captured
// from the real service): check, discover, a first sync of two companies,
// their officers and filings (paging) and five days of new companies into a
// DuckDB warehouse, then new companies today and a second sync that reads
// the last two days again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCompaniesHouseApi, ORIGIN, KEY } = require('./recorded/companies-houseApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createCompaniesHouseApi(today);

runRecordedApiSuite({
  name: 'Companies House',
  type: 'source-companies-house',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, company_numbers: '00445790, sc123456', incorporated_from: new Date(today - 5 * 86400000).toISOString().slice(0, 10), location: 'Manchester' },
  badConfig: { api_key: KEY, company_numbers: '445790' },
  badMessage: /8 characters/,
  streams: ['companies', 'officers', 'filing_history', 'new_companies'],
  first: { companies: 2, officers: 133, filing_history: 109, new_companies: 10 },
  second: { companies: 2, officers: 133, filing_history: 109, new_companies: 9 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/company/00445790/officers' && r.query.get('start_index') === '100'), 'reads the second page of officers');
    assert.ok(requests.some((r) => r.path === '/advanced-search/companies' && r.query.get('location') === 'Manchester' && r.query.get('incorporated_from') === r.query.get('incorporated_to')), 'searches one day at a time');
    const [c] = await warehouse("SELECT company_name, jurisdiction, postal_code, accounts_next_due::VARCHAR AS due, has_charges FROM raw.companies WHERE company_number = 'SC123456'");
    assert.deepEqual({ ...c }, { company_name: 'SAMPLE SCOTLAND LIMITED', jurisdiction: 'scotland', postal_code: 'EC1A 1BB', due: '2027-09-30', has_charges: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.officers WHERE resigned_on IS NOT NULL AND company_number = '00445790'"), 19);
    assert.equal(await n("SELECT count(*) AS n FROM raw.officers WHERE officer_id = 'officer004457905abc'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.new_companies'), 13);
  },
});
