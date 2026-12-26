'use strict';
// End to end against recorded Mailtrap answers (tests/recorded/mailtrapApi.js,
// sample data written by hand in the shape of Mailtrap's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// sandbox message and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMailtrapApi, ORIGIN } = require('./recorded/mailtrapApi');
const connector = require('../main');

const api = createMailtrapApi();

runRecordedApiSuite({
  name: 'Mailtrap',
  type: 'source-mailtrap',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, account_id: api.account },
  badConfig: { api_token: 'wrong', account_id: api.account },
  badMessage: /Mailtrap refused the API token \(Incorrect API token\)/,
  streams: ['accounts', 'projects', 'inboxes', 'messages', 'sending_domains'],
  first: { accounts: 1, projects: 1, inboxes: 2, messages: 66, sending_domains: 1 },
  // Every stream is read whole again, with the new message.
  second: { accounts: 1, projects: 1, inboxes: 2, messages: 67, sending_domains: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/accounts/1100/inboxes/201/messages' && r.query.get('last_id')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.messages WHERE inbox_id = 202'), 1);
    const [r] = await warehouse('SELECT domain_name AS d, dns_verified AS v FROM raw.sending_domains');
    assert.deepEqual({ ...r }, { d: 'mail.example.com', v: true });
  },
});
