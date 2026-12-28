'use strict';
// End to end against recorded SMSAPI answers (tests/recorded/smsapiApi.js,
// sample data written by hand in the shape of the SMSAPI documentation, not
// captured from a real account), on the smsapi.pl platform: check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a new and an edited contact and a second full sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSmsapiApi, ORIGIN } = require('./recorded/smsapiApi');
const connector = require('../main');

const api = createSmsapiApi();

runRecordedApiSuite({
  name: 'SMSAPI',
  type: 'source-smsapi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} `, region: 'smsapi.pl' },
  badConfig: { token: 'wrong', region: 'smsapi.pl' },
  badMessage: /SMSAPI refused the token \(Authorization failed\)/,
  streams: ['profile', 'contacts', 'groups', 'blacklist', 'sender_names', 'subusers'],
  first: { profile: 1, contacts: 230, groups: 2, blacklist: 4, sender_names: 2, subusers: 1 },
  second: { profile: 1, contacts: 231, groups: 2, blacklist: 4, sender_names: 2, subusers: 1 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE city = 'Gdansk'"), 1);
    const [p] = await warehouse('SELECT username AS u, points AS p FROM raw.profile');
    assert.deepEqual({ ...p }, { u: 'shop_admin', p: 812.5 });
  },
});
