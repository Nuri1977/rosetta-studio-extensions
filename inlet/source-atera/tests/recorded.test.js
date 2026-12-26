'use strict';
// End to end against recorded Atera answers (tests/recorded/ateraApi.js,
// sample data written by hand in the shape of Atera's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new ticket and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAteraApi, ORIGIN } = require('./recorded/ateraApi');
const connector = require('../main');

const api = createAteraApi();

runRecordedApiSuite({
  name: 'Atera',
  type: 'source-atera',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Atera refused the API key \(Authorization has been denied for this request\.\)/,
  streams: ['customers', 'contacts', 'agents', 'tickets', 'alerts'],
  first: { customers: 60, contacts: 2, agents: 2, tickets: 2, alerts: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { customers: 60, contacts: 2, agents: 2, tickets: 3, alerts: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v3/customers' && r.query.get('page') === '2'));
    const [tk] = await warehouse('SELECT ticket_status AS s, ticket_resolved_date IS NOT NULL AS r, end_user_id AS u FROM raw.tickets WHERE ticket_id = 401');
    assert.deepEqual({ ...tk, u: Number(tk.u) }, { s: 'Closed', r: true, u: 101 });
    const [a] = await warehouse('SELECT os_type AS o, online FROM raw.agents WHERE agent_id = 201');
    assert.deepEqual(a, { o: 'Work Station', online: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.customers WHERE created_on IS NOT NULL"), 60);
  },
});
