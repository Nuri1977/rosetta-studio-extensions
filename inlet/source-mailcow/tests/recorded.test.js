'use strict';
// End to end against recorded mailcow answers (tests/recorded/mailcowApi.js,
// sample data written by hand in the shape of mailcow's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// mailbox and alias and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMailcowApi, ORIGIN } = require('./recorded/mailcowApi');
const connector = require('../main');

const api = createMailcowApi();

runRecordedApiSuite({
  name: 'mailcow',
  type: 'source-mailcow',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /mailcow refused the API key/,
  streams: ['domains', 'mailboxes', 'aliases', 'resources', 'domain_admins', 'relayhosts'],
  // No relay hosts: mailcow answers {} for an empty list.
  first: { domains: 1, mailboxes: 2, aliases: 2, resources: 1, domain_admins: 1, relayhosts: 0 },
  second: { domains: 1, mailboxes: 3, aliases: 3, resources: 1, domain_admins: 1, relayhosts: 0 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT username, last_imap_login, last_smtp_login, active FROM raw.mailboxes ORDER BY username');
    assert.deepEqual(rows.map((r) => [r.username, r.last_imap_login === null, r.last_smtp_login, r.active]), [['ana@example.com', false, null, true], ['bo@example.com', false, null, true], ['cem@example.com', false, null, true]]);
    const [c] = await warehouse('SELECT address FROM raw.aliases WHERE is_catch_all');
    assert.deepEqual(c, { address: '@example.com' });
  },
});
