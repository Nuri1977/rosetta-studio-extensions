'use strict';
// End to end against recorded HaloPSA answers (tests/recorded/haloApi.js,
// sample data written by hand in the shape of HaloPSA's API documentation,
// not captured from a real instance): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a
// closed and a new ticket and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHaloApi, ORIGIN } = require('./recorded/haloApi');
const connector = require('../main');

const api = createHaloApi();

runRecordedApiSuite({
  name: 'HaloPSA',
  type: 'source-halopsa',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://acme.halopsa.com/api ', client_id: ` ${api.client} `, client_secret: api.secret },
  badConfig: { url: 'https://acme.halopsa.com', client_id: api.client, client_secret: 'wrong' },
  badMessage: /HaloPSA refused the application/,
  streams: ['tickets', 'clients', 'users', 'agents', 'assets'],
  first: { tickets: 3, clients: 1, users: 2, agents: 2, assets: 1 },
  // Every stream is read whole again.
  second: { tickets: 4, clients: 1, users: 2, agents: 2, assets: 1 },
  after: async ({ warehouse }) => {
    const [t] = await warehouse('SELECT status_id::INTEGER AS status_id, client_name, team FROM raw.tickets WHERE id = 2001');
    assert.deepEqual(t, { status_id: 9, client_name: 'Riverside Clinic', team: '1st Line' });
    const [n] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.tickets');
    assert.deepEqual(n, { n: 4 });
  },
});
