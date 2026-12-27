'use strict';
// End to end against recorded Frappe Helpdesk answers
// (tests/recorded/frappeHelpdeskApi.js, sample data written by hand in the
// shape of the Frappe REST API and the Helpdesk doctypes, not captured from a
// real site): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one busy answer on the way), then a resolved ticket and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFrappeHelpdeskApi, ORIGIN } = require('./recorded/frappeHelpdeskApi');
const connector = require('../main');

const api = createFrappeHelpdeskApi();

runRecordedApiSuite({
  name: 'Frappe Helpdesk',
  type: 'source-frappe-helpdesk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://support.example.com/helpdesk/tickets ', api_key: ` ${api.key} `, api_secret: api.secret, start_date: '2026-12-01' },
  badConfig: { url: 'https://support.example.com', api_key: api.key, api_secret: 'wrong' },
  badMessage: /Frappe Helpdesk refused the API key or secret/,
  streams: ['tickets', 'agents', 'teams', 'customers', 'articles'],
  first: { tickets: 3, agents: 1, teams: 2, customers: 1, articles: 1 },
  // Tickets changed after the newest change seen.
  second: { tickets: 1, agents: 1, teams: 2, customers: 1, articles: 1 },
  after: async ({ warehouse }) => {
    const [t] = await warehouse('SELECT status, agent_group, via_customer_portal, resolution_date IS NOT NULL AS resolved FROM raw.tickets WHERE name = 101');
    assert.deepEqual(t, { status: 'Resolved', agent_group: 'Billing', via_customer_portal: true, resolved: true });
    const [n] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.tickets');
    assert.deepEqual(n, { n: 3 });
  },
});
