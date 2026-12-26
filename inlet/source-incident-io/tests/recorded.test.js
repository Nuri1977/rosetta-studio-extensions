'use strict';
// End to end against recorded incident.io answers (tests/recorded/incidentIoApi.js,
// sample data written by hand in the shape of incident.io's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// incident and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createIncidentIoApi, ORIGIN } = require('./recorded/incidentIoApi');
const connector = require('../main');

const api = createIncidentIoApi();

runRecordedApiSuite({
  name: 'incident.io',
  type: 'source-incident-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /incident\.io refused the API key \(Invalid API key\)/,
  streams: ['incidents', 'follow_ups', 'severities', 'incident_statuses', 'users'],
  first: { incidents: 260, follow_ups: 1, severities: 2, incident_statuses: 1, users: 1 },
  // Every stream is read whole again, with the new incident.
  second: { incidents: 261, follow_ups: 1, severities: 2, incident_statuses: 1, users: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/incidents' && r.query.get('after') === '01INC0249'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.incidents'), 261);
    const [i] = await warehouse("SELECT status AS s, severity AS v, creator_email AS c, json_extract_string(incident_role_assignments, '$[0].role.name') AS r FROM raw.incidents WHERE reference = 'INC-1'");
    assert.deepEqual({ ...i }, { s: 'Investigating', v: 'Major', c: 'oncall@acme.example', r: 'Incident Lead' });
  },
});
