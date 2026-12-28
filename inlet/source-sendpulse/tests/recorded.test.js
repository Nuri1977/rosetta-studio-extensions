'use strict';
// End to end against recorded SendPulse answers (tests/recorded/sendpulseApi.js,
// sample data written by hand in the shape of SendPulse's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an unsubscribed contact and a sent campaign, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSendpulseApi, ORIGIN } = require('./recorded/sendpulseApi');
const connector = require('../main');

const api = createSendpulseApi();

runRecordedApiSuite({
  name: 'SendPulse',
  type: 'source-sendpulse',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { client_id: ` ${api.id} `, client_secret: ` ${api.key} ` },
  badConfig: { client_id: api.id, client_secret: 'wrong' },
  badMessage: /Client authentication failed/,
  streams: ['addressbooks', 'addressbook_emails', 'campaigns', 'senders'],
  first: { addressbooks: 3, addressbook_emails: 540, campaigns: 140, senders: 2 },
  second: { addressbooks: 3, addressbook_emails: 541, campaigns: 140, senders: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/campaigns' && r.query.get('offset') === '100' && r.query.get('limit') === '100'), 'pages with limit and offset');
    const [e] = await warehouse("SELECT status_explain FROM raw.addressbook_emails WHERE addressbook_id = 401 AND email = 'p1@mail.example'");
    assert.equal(e.status_explain, 'Unsubscribed');
    const [c] = await warehouse('SELECT status, subject, list_id FROM raw.campaigns WHERE id = 7140');
    assert.deepEqual({ ...c }, { status: 3n, subject: 'Hi 140', list_id: 401n });
    assert.equal(await n('SELECT count(*) AS n FROM raw.addressbook_emails WHERE addressbook_id = 401'), 91);
  },
});
