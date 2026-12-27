'use strict';
// End to end against recorded Stalwart answers (tests/recorded/stalwartApi.js,
// sample data written by hand in the shape of Stalwart's management API
// documentation, not captured from a real server): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new account and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStalwartApi, ORIGIN } = require('./recorded/stalwartApi');
const connector = require('../main');

const api = createStalwartApi();

runRecordedApiSuite({
  name: 'Stalwart Mail Server',
  type: 'source-stalwart',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://mail.example.com/ ', username: ` ${api.user} `, password: api.pass },
  badConfig: { url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /Stalwart refused the user name or password \(You have to authenticate first\.\)/,
  streams: ['accounts', 'groups', 'mailing_lists', 'domains'],
  first: { accounts: 230, groups: 1, mailing_lists: 1, domains: 1 },
  // Every stream is read whole again, with the new account.
  second: { accounts: 231, groups: 1, mailing_lists: 1, domains: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('types') === 'individual' && r.query.get('page') === '3'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.accounts WHERE name = 'user0' AND used_quota = 999"), 1);
    const [l] = await warehouse("SELECT json_extract_string(external_members, '$[0]') AS e, json_extract_string(emails, '$[0]') AS m FROM raw.mailing_lists");
    assert.deepEqual({ ...l }, { e: 'friend@other.example', m: 'all@acme.example' });
  },
});
