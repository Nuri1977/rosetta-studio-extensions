'use strict';
// End to end against recorded Vonage answers (tests/recorded/vonageApi.js,
// sample data written by hand in the shape of the Vonage API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// three new SMS records and a second sync from the saved date_received.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createVonageApi, REST, API } = require('./recorded/vonageApi');
const connector = require('../main');

const day = 86400000;
const startMs = Math.floor(Date.now() / day) * day - 3 * day;
const api = createVonageApi(startMs);

runRecordedApiSuite({
  name: 'Vonage',
  type: 'source-vonage',
  connector,
  api: { origins: { [REST]: api.rest, [API]: api.api }, advance: api.advance },
  config: { api_key: ' a1b2c3d4 ', api_secret: 'VonSecret99', start_date: new Date(startMs).toISOString() },
  badConfig: { api_key: 'a1b2c3d4', api_secret: 'wrong' },
  badMessage: /Vonage refused the API key and secret \(You did not provide correct credentials/,
  streams: ['balance', 'numbers', 'applications', 'subaccounts', 'sms_records'],
  first: { balance: 1, numbers: 103, applications: 2, subaccounts: 1, sms_records: 120 },
  second: { balance: 1, numbers: 103, applications: 2, subaccounts: 1, sms_records: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/reports/records' && r.query.get('cursor') === '25'), 'follows the next link');
    assert.equal(await n('SELECT count(*) AS n FROM raw.sms_records'), 123);
    const [r] = await warehouse("SELECT total_price AS p, latency::INT AS l FROM raw.sms_records WHERE message_id = 'msg-121'");
    assert.deepEqual({ ...r }, { p: 0.041, l: 4000 });
  },
});
