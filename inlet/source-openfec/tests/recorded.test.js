'use strict';
// End to end against recorded OpenFEC answers (tests/recorded/openfecApi.js,
// sample data written by hand in the shape of the OpenFEC API documentation,
// not captured from the real service): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new filing and a second, incremental sync. The filings are built around
// today, so the reads are the same whenever the test runs.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenFecApi, ORIGIN } = require('./recorded/openfecApi');
const connector = require('../main');

const DAY = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createOpenFecApi(today);

runRecordedApiSuite({
  name: 'OpenFEC',
  type: 'source-openfec',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, cycle: 2026, state: 'ca', committee_ids: 'c00000003', start_date: new Date(today - 20 * DAY).toISOString().slice(0, 10) },
  badConfig: { api_key: 'wrong', cycle: 2026 },
  badMessage: /OpenFEC refused the API key \(An invalid api_key was supplied/,
  streams: ['candidates', 'committees', 'filings'],
  first: { candidates: 230, committees: 40, filings: 150 },
  second: { candidates: 230, committees: 40, filings: 19 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/candidates/' && r.query.get('page') === '3' && r.query.get('api_key') === api.key), 'pages by number with the key');
    assert.ok(requests.some((r) => r.path === '/v1/filings/' && r.query.get('committee_id') === 'C00000003'), 'sends the committee IDs in upper case');
    assert.equal(await n('SELECT count(*) AS n FROM raw.filings'), 151);
    const [f] = await warehouse('SELECT total_receipts, receipt_date::VARCHAR AS d, report_type_full FROM raw.filings WHERE file_number = 1700005');
    assert.deepEqual({ ...f }, { total_receipts: 1005.5, d: new Date(today - 5 * DAY).toISOString().slice(0, 10), report_type_full: 'OCTOBER QUARTERLY' });
  },
});
