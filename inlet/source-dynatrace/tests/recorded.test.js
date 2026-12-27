'use strict';
// End to end against recorded Dynatrace answers (tests/recorded/dynatraceApi.js,
// sample data written by hand in the shape of the Environment API v2, not
// captured from a real environment): check, discover, a first sync of every
// stream into a DuckDB warehouse (two pages of hosts through nextPageKey sent
// alone, with one 503 answer on the way), then a problem that closed, a new
// open one, a new audit entry and an SLO in warning, and a second sync that
// reads problems three days back.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDynatraceApi, ORIGIN } = require('./recorded/dynatraceApi');
const connector = require('../main');

const api = createDynatraceApi();

runRecordedApiSuite({
  name: 'Dynatrace',
  type: 'source-dynatrace',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { environment_url: `${ORIGIN}/api/v2/`, api_token: ` ${api.token} `, start_date: '2026-12-01', lookback_days: 3 },
  badConfig: { environment_url: ORIGIN, api_token: 'wrong' },
  badMessage: /Dynatrace refused the access token \(Token Authentication failed\)/,
  streams: ['problems', 'events', 'audit_logs', 'hosts', 'services', 'slos'],
  first: { problems: 120, events: 40, audit_logs: 25, hosts: 620, services: 12, slos: 1 },
  // Problems and events from three days before the last start; audit logs from the last.
  second: { problems: 74, events: 40, audit_logs: 2, hosts: 620, services: 12, slos: 1 },
  after: async ({ warehouse, n }) => {
    const [p] = await warehouse("SELECT status, end_time IS NOT NULL AS ended, severity_level FROM raw.problems WHERE problem_id = '-1120_V2'");
    assert.deepEqual(p, { status: 'CLOSED', ended: true, severity_level: 'AVAILABILITY' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.problems WHERE status = 'OPEN' AND end_time IS NULL"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.problems'), 121);
    const [e] = await warehouse("SELECT entity_type, entity_name FROM raw.events WHERE event_id = 'ev-5'");
    assert.deepEqual(e, { entity_type: 'SERVICE', entity_name: 'svc-1' });
    const [s] = await warehouse('SELECT status, target FROM raw.slos');
    assert.deepEqual(s, { status: 'WARNING', target: 99.5 });
    assert.match(api.froms.find((f) => !f.startsWith('now')), /^2026-12-01T00:00:00(\.000)?Z$/);
  },
});
