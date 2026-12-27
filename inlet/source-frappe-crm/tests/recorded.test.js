'use strict';
// End to end against recorded Frappe CRM answers (tests/recorded/frappeCrmApi.js,
// sample data written by hand in the shape of Frappe's REST API, not captured
// from a real site): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new and a
// changed lead, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFrappeCrmApi, ORIGIN } = require('./recorded/frappeCrmApi');
const connector = require('../main');

const api = createFrappeCrmApi();

runRecordedApiSuite({
  name: 'Frappe CRM',
  type: 'source-frappe-crm',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://crm.example.com/crm ', api_key: ` ${api.key} `, api_secret: api.secret },
  badConfig: { url: ORIGIN, api_key: api.key, api_secret: 'wrong' },
  badMessage: /Frappe refused the API key or secret \(frappe\.exceptions\.AuthenticationError\)/,
  streams: ['leads', 'deals', 'organizations', 'contacts', 'tasks', 'notes'],
  first: { leads: 230, deals: 1, organizations: 1, contacts: 1, tasks: 1, notes: 1 },
  // From the saved time on (the newest record again, inclusive), with the new
  // and the changed lead.
  second: { leads: 3, deals: 1, organizations: 1, contacts: 1, tasks: 1, notes: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => decodeURIComponent(r.path) === '/api/resource/CRM Lead' && r.query.get('limit_start') === '200'));
    assert.ok(requests.some((r) => (r.query.get('filters') || '').startsWith('[["modified",">=","2026-01-10 13:00:00"]]')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.leads WHERE status = 'Qualified'"), 1);
    const [d] = await warehouse('SELECT deal_value::INTEGER AS v, expected_closure_date::TEXT AS c FROM raw.deals');
    assert.deepEqual({ ...d }, { v: 12000, c: '2026-03-31' });
  },
});
