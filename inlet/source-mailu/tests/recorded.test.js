'use strict';
// End to end against recorded Mailu answers (tests/recorded/mailuApi.js,
// sample data written by hand in the shape of Mailu's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMailuApi, ORIGIN } = require('./recorded/mailuApi');
const connector = require('../main');

const api = createMailuApi();

runRecordedApiSuite({
  name: 'Mailu',
  type: 'source-mailu',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://mail.example.com/api/v1/ ', api_token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_token: 'wrong' },
  badMessage: /Mailu refused the API token \(Authorization required\)/,
  streams: ['domains', 'users', 'aliases', 'alternative_domains', 'relays'],
  first: { domains: 1, users: 25, aliases: 1, alternative_domains: 1, relays: 1 },
  // Every stream is read whole again, with the new user.
  second: { domains: 1, users: 26, aliases: 1, alternative_domains: 1, relays: 1 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.users'), 26);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE email = 'user2@acme.example' AND quota_bytes_used = 5000000"), 1);
    const [a] = await warehouse("SELECT json_array_length(destination)::INTEGER AS d, wildcard AS w FROM raw.aliases WHERE email = 'info@acme.example'");
    assert.deepEqual({ ...a }, { d: 2, w: false });
  },
});
