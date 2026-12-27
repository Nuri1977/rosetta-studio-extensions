'use strict';
// End to end against recorded Keycloak answers (tests/recorded/keycloakApi.js,
// sample data written by hand in the shape of Keycloak's Admin REST API
// documentation, not captured from a real server): check, discover, a first
// sync of every stream into a DuckDB warehouse (three pages of users, with one
// 503 answer on the way), then a new user and an enabled one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKeycloakApi, ORIGIN } = require('./recorded/keycloakApi');
const connector = require('../main');

const api = createKeycloakApi();

runRecordedApiSuite({
  name: 'Keycloak',
  type: 'source-keycloak',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, realm: ' acme ', client_id: ` ${api.client} `, client_secret: api.secret },
  badConfig: { url: ORIGIN, realm: 'acme', client_id: api.client, client_secret: 'wrong' },
  badMessage: /Invalid client/,
  streams: ['users', 'groups', 'clients', 'roles'],
  first: { users: 205, groups: 1, clients: 2, roles: 2 },
  // Every stream is read whole each time.
  second: { users: 206, groups: 1, clients: 2, roles: 2 },
  after: async ({ warehouse, n }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE NOT enabled'), 19);
    const [u] = await warehouse("SELECT email, attributes->'dept'->>0 AS dept FROM raw.users WHERE username = 'user1'");
    assert.deepEqual(u, { email: 'user1@example.com', dept: 'sales' });
    const [c] = await warehouse("SELECT service_accounts_enabled AS sa FROM raw.clients WHERE client_id = 'inlet-reader'");
    assert.deepEqual(c, { sa: true });
    assert.ok(api.tokens() >= 1);
  },
});
