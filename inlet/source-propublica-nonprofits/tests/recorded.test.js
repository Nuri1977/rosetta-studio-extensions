'use strict';
// End to end against a recorded ProPublica Nonprofit Explorer API
// (tests/recorded/propublicaNonprofitsApi.js, sample data written by hand in
// the shape of the documented API, not captured from the real service):
// check, discover, a first sync into a DuckDB warehouse that pages through a
// search from page 0, then a new filing and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPropublicaNonprofitsApi, ORIGIN } = require('./recorded/propublicaNonprofitsApi');
const connector = require('../main');

const api = createPropublicaNonprofitsApi();

runRecordedApiSuite({
  name: 'ProPublica Nonprofit Explorer',
  type: 'source-propublica-nonprofits',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { query: 'museum', state: 'ny', eins: '11-1111111, 222222222' },
  streams: ['organizations', 'organization_details', 'filings'],
  first: { organizations: 3, organization_details: 2, filings: 1 },
  second: { organizations: 3, organization_details: 2, filings: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT tax_year::INTEGER AS y, total_revenue, form_type::INTEGER AS f FROM raw.filings WHERE ein = 111111111 ORDER BY y');
    assert.deepEqual(rows.map((r) => ({ ...r })), [{ y: 2024, total_revenue: 5200000, f: 0 }, { y: 2025, total_revenue: 5600000, f: 0 }]);
    const [o] = await warehouse('SELECT name, revenue_amount FROM raw.organization_details WHERE ein = 222222222');
    assert.deepEqual({ ...o }, { name: 'EXAMPLE HISTORY MUSEUM', revenue_amount: 5200000 });
  },
});
