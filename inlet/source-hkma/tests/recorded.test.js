'use strict';
// End to end against recorded HKMA Open API answers (tests/recorded/hkmaApi.js,
// sample data written by hand in the shape of the HKMA API documentation, not
// captured from the real service): check, discover, a first sync of 250 days
// of exchange rates, interbank rates and interbank liquidity read in pages of
// 100 into a DuckDB warehouse, then five new days and a second sync that reads
// only from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHkmaApi, ORIGIN } = require('./recorded/hkmaApi');
const connector = require('../main');

const start = Date.parse('2024-01-01T00:00:00Z');
const api = createHkmaApi(start, 250);

runRecordedApiSuite({
  name: 'HKMA',
  type: 'source-hkma',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: '2024-01-01' },
  badConfig: { start_date: '2024-1-1' },
  badMessage: /YYYY-MM-DD/,
  streams: ['exchange_rates', 'interbank_rates', 'interbank_liquidity'],
  first: { exchange_rates: 250, interbank_rates: 250, interbank_liquidity: 250 },
  second: { exchange_rates: 6, interbank_rates: 6, interbank_liquidity: 6 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path.endsWith('/er-eeri-daily') && r.query.get('offset') === '200').length >= 1, 'reads in pages');
    const [c] = await warehouse("SELECT count(*)::INT AS n, max(end_of_day)::VARCHAR AS last FROM raw.exchange_rates");
    assert.deepEqual({ ...c }, { n: 255, last: '2024-09-11' });
    const [l] = await warehouse("SELECT closing_balance FROM raw.interbank_liquidity WHERE end_of_date = '2024-01-03'");
    assert.equal(l.closing_balance, 44702);
  },
});
