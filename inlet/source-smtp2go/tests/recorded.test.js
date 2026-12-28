'use strict';
// End to end against recorded SMTP2GO answers (tests/recorded/smtp2goApi.js,
// sample data written by hand in the shape of SMTP2GO's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new delivery and a new suppression, and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSmtp2goApi, ORIGIN } = require('./recorded/smtp2goApi');
const connector = require('../main');

const api = createSmtp2goApi();

runRecordedApiSuite({
  name: 'SMTP2GO',
  type: 'source-smtp2go',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2025-12-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /SMTP2GO refused the API key \(The API key is not valid\)/,
  streams: ['activity', 'sender_domains', 'smtp_users', 'suppressions', 'email_summary'],
  first: { activity: 2300, sender_domains: 3, smtp_users: 2, suppressions: 37, email_summary: 1 },
  second: { activity: 8, sender_domains: 3, smtp_users: 2, suppressions: 38, email_summary: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/activity/search' && r.body && r.body.continue_token === '2000'), 'follows continue_token');
    assert.equal(await n('SELECT count(*) AS n FROM raw.activity'), 2301);
    const [d] = await warehouse("SELECT dkim_verified, rpath_verified FROM raw.sender_domains WHERE domain = 'mail2.shop.example'");
    assert.deepEqual({ ...d }, { dkim_verified: true, rpath_verified: false });
    const [u] = await warehouse("SELECT custom_ratelimit_value FROM raw.smtp_users WHERE username = 'crm-smtp'");
    assert.equal(u.custom_ratelimit_value, 500n);
  },
});
