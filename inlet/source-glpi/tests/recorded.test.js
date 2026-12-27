'use strict';
// End to end against recorded GLPI answers (tests/recorded/glpiApi.js, sample
// data written by hand in the shape of GLPI's REST API documentation, not
// captured from a real server): a session opened with the user token, check,
// a refused token, discover, a first sync of every stream into a DuckDB
// warehouse (200 computers over two ranges, one busy answer on the way), then
// a new and a solved ticket and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGlpiApi, ORIGIN } = require('./recorded/glpiApi');
const connector = require('../main');
const hooks = require('../hooks');

const api = createGlpiApi();
hooks.forgetSessions();
const config = { url: `${ORIGIN}/apirest.php/`, user_token: ` ${api.userToken} `, app_token: api.appToken };

runRecordedApiSuite({
  name: 'GLPI',
  type: 'source-glpi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config,
  badConfig: { ...config, user_token: 'wrong' },
  badMessage: /GLPI refused the sign-in: ERROR_GLPI_LOGIN_USER_TOKEN/,
  streams: ['tickets', 'computers', 'software', 'users', 'groups', 'entities'],
  first: { tickets: 2, computers: 200, software: 1, users: 1, groups: 1, entities: 1 },
  second: { tickets: 3, computers: 200, software: 1, users: 1, groups: 1, entities: 1 },
  after: async ({ warehouse, requests }) => {
    const rows = await warehouse('SELECT id, status, is_deleted FROM raw.tickets ORDER BY id');
    assert.deepEqual(rows.map((r) => Number(r.status)), [5, 6, 1]);
    assert.equal(rows[0].is_deleted, false);
    assert.ok((typeof requests === 'function' ? requests() : requests).some((r) => r.query.get('range') === '100-199'));
  },
});
