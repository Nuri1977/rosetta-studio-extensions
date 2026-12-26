'use strict';
// End to end against recorded MailerSend answers (tests/recorded/mailerSendApi.js,
// sample data written by hand in the shape of MailerSend's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// message and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMailerSendApi, ORIGIN } = require('./recorded/mailerSendApi');
const connector = require('../main');

const api = createMailerSendApi();

runRecordedApiSuite({
  name: 'MailerSend',
  type: 'source-mailersend',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /MailerSend refused the API token \(Unauthenticated\.\)/,
  streams: ['domains', 'messages', 'templates', 'recipients'],
  first: { domains: 1, messages: 215, templates: 2, recipients: 2 },
  // Every stream is read whole again, with the new message.
  second: { domains: 1, messages: 216, templates: 2, recipients: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/messages' && r.query.get('page') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.recipients WHERE deleted_at IS NULL'), 2);
    const [r] = await warehouse("SELECT name AS n, is_verified AS v FROM raw.domains");
    assert.deepEqual({ ...r }, { n: 'mail.example.com', v: true });
  },
});
