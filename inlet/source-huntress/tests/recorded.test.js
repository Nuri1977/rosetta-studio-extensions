'use strict';
// End to end against recorded Huntress answers (tests/recorded/huntressApi.js,
// sample data written by hand in the shape of Huntress's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// renamed agent and a closed incident, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHuntressApi, ORIGIN } = require('./recorded/huntressApi');
const connector = require('../main');

const api = createHuntressApi();

runRecordedApiSuite({
  name: 'Huntress',
  type: 'source-huntress',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, api_secret: api.secret },
  badConfig: { api_key: api.key, api_secret: 'wrong' },
  badMessage: /Huntress refused the API key \(Invalid API credentials\)/,
  streams: ['organizations', 'agents', 'incident_reports', 'reports', 'billing_reports'],
  first: { organizations: 2, agents: 1210, incident_reports: 4, reports: 1, billing_reports: 1 },
  // Incident reports from the saved cursor (the last one again, as the filter is gte); the rest whole.
  second: { organizations: 2, agents: 1210, incident_reports: 2, reports: 1, billing_reports: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/agents' && r.query.get('page_token') === '1000'));
    assert.ok(requests.some((r) => r.path === '/v1/incident_reports' && r.query.get('updated_at_min')));
    const [a] = await warehouse('SELECT hostname, organization_id::INTEGER AS organization_id, defender_status FROM raw.agents WHERE id = 1');
    assert.deepEqual(a, { hostname: 'renamed', organization_id: 1, defender_status: 'Healthy' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.incident_reports WHERE status = 'closed'"), 2);
  },
});
