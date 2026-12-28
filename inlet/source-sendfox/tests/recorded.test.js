'use strict';
// End to end against recorded SendFox answers (tests/recorded/sendfoxApi.js,
// sample data written by hand in the shape of SendFox's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new contact, an unsubscribe and a sent campaign, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSendfoxApi, ORIGIN } = require('./recorded/sendfoxApi');
const connector = require('../main');

const api = createSendfoxApi();

runRecordedApiSuite({
  name: 'SendFox',
  type: 'source-sendfox',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.key} ` },
  badConfig: { access_token: 'wrong' },
  badMessage: /SendFox refused the token \(Unauthenticated\.\)/,
  streams: ['contacts', 'unsubscribes', 'lists', 'campaigns'],
  first: { contacts: 520, unsubscribes: 40, lists: 4, campaigns: 63 },
  second: { contacts: 521, unsubscribes: 41, lists: 4, campaigns: 63 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/contacts' && r.query.get('page') === '11'), 'follows next_page_url');
    const [c] = await warehouse('SELECT unsubscribed_at IS NOT NULL AS u, email FROM raw.contacts WHERE id = 1001');
    assert.deepEqual({ ...c }, { u: true, email: 'fan1@mail.example' });
    const [m] = await warehouse('SELECT sent_at IS NOT NULL AS s, sent_count FROM raw.campaigns WHERE id = 363');
    assert.deepEqual({ ...m }, { s: true, sent_count: 500n });
    assert.equal(await n('SELECT count(*) AS n FROM raw.unsubscribes'), 41);
  },
});
