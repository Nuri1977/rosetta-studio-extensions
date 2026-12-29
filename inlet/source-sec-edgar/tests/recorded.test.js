'use strict';
// End to end against recorded SEC EDGAR answers
// (tests/recorded/sec-edgarApi.js, sample data written by hand in the shape
// of the EDGAR API documentation, not captured from the real service): check
// (and a User-Agent without an email refused), discover, a first sync of two
// companies into a DuckDB warehouse (with one rate limit answer on the way),
// then a new filing and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSecApi, DATA, WWW } = require('./recorded/sec-edgarApi');
const connector = require('../main');

const api = createSecApi();

runRecordedApiSuite({
  name: 'SEC EDGAR',
  type: 'source-sec-edgar',
  connector,
  api: { origins: { [DATA]: api.handler, [WWW]: api.handler }, advance: api.advance },
  config: { ciks: '1234567, 0007654321', user_agent: 'Sample Corp admin@sample.test' },
  badConfig: { ciks: '1234567', user_agent: 'Sample Corp' },
  badMessage: /contact email/,
  streams: ['companies', 'filings', 'company_facts', 'tickers'],
  first: { companies: 2, filings: 42, company_facts: 30, tickers: 5 },
  second: { companies: 2, filings: 43, company_facts: 30, tickers: 5 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/xbrl/companyfacts/CIK0007654321.json'), 'pads the CIK');
    assert.equal(await n("SELECT count(*) AS n FROM raw.filings WHERE cik = '0001234567'"), 31);
    const [f] = await warehouse("SELECT form, report_date, is_xbrl, url FROM raw.filings WHERE accession_number = '0001234567-26-000031'");
    assert.deepEqual({ ...f }, { form: '10-Q', report_date: '2026-09-30', is_xbrl: 1n, url: 'https://www.sec.gov/Archives/edgar/data/1234567/000123456726000031/doc0.htm' });
    const [v] = await warehouse("SELECT value, unit, start, fy FROM raw.company_facts WHERE cik = '0001234567' AND concept = 'EntityCommonStockSharesOutstanding' AND fy = 2020");
    assert.equal(v.value, 2000000);
    assert.equal(v.start, null);
  },
});
