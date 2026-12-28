'use strict';
// End to end against recorded MessageBird answers
// (tests/recorded/messagebirdApi.js, sample data written by hand in the shape
// of MessageBird's REST API documentation, not captured from a real account):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new message and a renamed
// contact, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMessagebirdApi, ORIGIN } = require('./recorded/messagebirdApi');
const connector = require('../main');

const api = createMessagebirdApi();

runRecordedApiSuite({
  name: 'MessageBird',
  type: 'source-messagebird',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_key: ` ${api.key} ` },
  badConfig: { access_key: 'wrong' },
  badMessage: /MessageBird refused the access key \(Request not allowed \(incorrect access_key\)\)/,
  streams: ['messages', 'contacts', 'groups', 'balance'],
  first: { messages: 650, contacts: 230, groups: 2, balance: 1 },
  second: { messages: 651, contacts: 230, groups: 2, balance: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/messages' && r.query.get('offset') === '600'), 'follows links.next');
    const [m] = await warehouse(`SELECT recipients_failed, direction FROM raw.messages WHERE id = 'm${'9'.padStart(31, '0')}'`);
    assert.deepEqual({ ...m }, { recipients_failed: 1n, direction: 'mt' });
    const [c] = await warehouse("SELECT first_name, msisdn FROM raw.contacts WHERE id = 'c1'");
    assert.deepEqual({ ...c }, { first_name: 'Patricia', msisdn: '31612345001' });
  },
});
