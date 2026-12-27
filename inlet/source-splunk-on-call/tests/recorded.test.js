'use strict';
// End to end against recorded Splunk On-Call answers
// (tests/recorded/splunkOnCallApi.js, sample data written by hand in the shape
// of the API documentation, not captured from a real organization): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one rate
// limit answer on the way), then a new incident and user, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSplunkOnCallApi, ORIGIN } = require('./recorded/splunkOnCallApi');
const connector = require('../main');

const api = createSplunkOnCallApi();

runRecordedApiSuite({
  name: 'Splunk On-Call',
  type: 'source-splunk-on-call',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_id: api.id, api_key: ` ${api.key} `, start_date: '2026-01-01' },
  badConfig: { api_id: api.id, api_key: 'wrong' },
  badMessage: /Splunk On-Call refused the API ID or key \(Invalid API credentials\)/,
  streams: ['users', 'teams', 'escalation_policies', 'routing_keys', 'incidents'],
  first: { users: 1, teams: 1, escalation_policies: 1, routing_keys: 2, incidents: 101 },
  // No changed-since filter, so every stream is read whole again.
  second: { users: 2, teams: 1, escalation_policies: 1, routing_keys: 2, incidents: 102 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api-reporting/v2/incidents' && r.query.get('offset') === '100' && r.query.get('startedAfter') === '2026-01-01T00:00:00Z'));
    const [i] = await warehouse("SELECT current_phase, routing_key, CAST(alert_count AS INTEGER) AS n FROM raw.incidents WHERE incident_number = '8'");
    assert.deepEqual(i, { current_phase: 'ACKED', routing_key: 'default', n: 3 });
    const [p] = await warehouse('SELECT slug, team_slug FROM raw.escalation_policies');
    assert.deepEqual(p, { slug: 'pol-db', team_slug: 'team-db' });
  },
});
