'use strict';
// End to end against recorded BulkSMS answers (tests/recorded/bulksmsApi.js,
// sample data written by hand in the shape of the BulkSMS JSON REST API v1
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then 15 new messages and a second sync after the saved date.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBulkSmsApi, ORIGIN } = require('./recorded/bulksmsApi');
const connector = require('../main');

const api = createBulkSmsApi();

runRecordedApiSuite({
  name: 'BulkSMS',
  type: 'source-bulksms',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token_id: ' tok-id ', token_secret: 'tok-secret' },
  badConfig: { token_id: 'tok-id', token_secret: 'wrong' },
  badMessage: /BulkSMS refused the API token \(You do not have valid credentials/,
  streams: ['profile', 'blocked_numbers', 'messages'],
  first: { profile: 1, blocked_numbers: 1, messages: 2300 },
  second: { profile: 1, blocked_numbers: 1, messages: 15 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/messages' && / and submission\.date</.test(r.query.get('filter') || '')), 'pages back by submission date');
    assert.equal(await n('SELECT count(*) AS n FROM raw.messages'), 2315);
    assert.equal(await n("SELECT count(*) AS n FROM raw.messages WHERE type = 'RECEIVED'"), 232);
  },
});
