'use strict';
// End to end against a recorded FDIC BankFind Suite API
// (tests/recorded/fdicBankfindApi.js, sample data written by hand in the
// shape of the documented API, not captured from the real service): check,
// discover, a first sync into a DuckDB warehouse that pages through the
// state's active banks, then a new bank and a changed balance sheet and a
// second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFdicBankfindApi, ORIGIN } = require('./recorded/fdicBankfindApi');
const connector = require('../main');

const api = createFdicBankfindApi();

runRecordedApiSuite({
  name: 'FDIC BankFind',
  type: 'source-fdic-bankfind',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { state: 'ny', read_locations: true, api_key: 'demo-key' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Invalid api_key/,
  streams: ['institutions', 'failures', 'locations'],
  first: { institutions: 2, failures: 1, locations: 1 },
  second: { institutions: 3, failures: 1, locations: 1 },
  after: async ({ warehouse }) => {
    const [b] = await warehouse('SELECT name, total_assets, report_date FROM raw.institutions WHERE cert = 1001');
    assert.deepEqual({ ...b }, { name: 'Hudson Valley Sample Bank', total_assets: 415500, report_date: '09/30/2026' });
    const [f] = await warehouse('SELECT fail_date, estimated_loss FROM raw.failures');
    assert.deepEqual({ ...f }, { fail_date: '5/12/2019', estimated_loss: 6200 });
  },
});
