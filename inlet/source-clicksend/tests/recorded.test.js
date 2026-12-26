'use strict';
// End to end against recorded ClickSend answers (tests/recorded/
// clicksendApi.js, sample data written by hand in the shape of ClickSend's API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then two new messages and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createClicksendApi, ORIGIN } = require('./recorded/clicksendApi');
const connector = require('../main');

const api = createClicksendApi();

runRecordedApiSuite({
  name: 'ClickSend',
  type: 'source-clicksend',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { username: api.user, api_key: ` ${api.key} ` },
  badConfig: { username: api.user, api_key: 'wrong' },
  badMessage: /ClickSend refused the username or API key \(Invalid username or API key\.\)/,
  streams: ['sms_history', 'sms_inbound', 'contact_lists', 'contacts'],
  pick: (s) => (s === 'sms_history' ? { syncMode: 'incremental', destinationSyncMode: 'append_dedup', cursorField: ['date'] } : undefined),
  first: { sms_history: 140, sms_inbound: 1, contact_lists: 2, contacts: 2 },
  // History from the saved cursor (the last message read again), the rest whole.
  second: { sms_history: 3, sms_inbound: 1, contact_lists: 2, contacts: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/sms/history' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/v3/sms/history' && r.query.get('date_from')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.sms_history'), 142);
    const [c] = await warehouse('SELECT custom_1 AS c, date_added IS NOT NULL AS d FROM raw.contacts WHERE contact_id = 51');
    assert.deepEqual(c, { c: 'vip', d: true });
  },
});
