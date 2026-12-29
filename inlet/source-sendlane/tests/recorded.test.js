'use strict';
// End to end against recorded Sendlane answers (tests/recorded/sendlaneApi.js,
// sample data written by hand in the shape of Sendlane's v2 API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new contact, a withdrawn consent and a new tag, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSendlaneApi, ORIGIN } = require('./recorded/sendlaneApi');
const connector = require('../main');

const api = createSendlaneApi();

runRecordedApiSuite({
  name: 'Sendlane',
  type: 'source-sendlane',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Sendlane refused the API token \(Unauthenticated\.\)/,
  streams: ['contacts', 'lists', 'tags', 'custom_fields'],
  first: { contacts: 365, lists: 9, tags: 22, custom_fields: 3 },
  second: { contacts: 366, lists: 9, tags: 23, custom_fields: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/contacts' && r.query.get('page') === '4' && r.query.get('per_page') === '100'), 'follows links.next');
    const [c] = await warehouse('SELECT email_consent, sms_consent FROM raw.contacts WHERE id = 80001');
    assert.deepEqual({ ...c }, { email_consent: false, sms_consent: false });
    assert.equal(await n('SELECT count(*) AS n FROM raw.contacts'), 366);
  },
});
