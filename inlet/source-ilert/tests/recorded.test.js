'use strict';
// End to end against recorded ilert answers (tests/recorded/ilertApi.js,
// sample data written by hand in the shape of ilert's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then an
// accepted alert, a new alert and a changed user, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createIlertApi, ORIGIN } = require('./recorded/ilertApi');
const connector = require('../main');

const api = createIlertApi();

runRecordedApiSuite({
  name: 'ilert',
  type: 'source-ilert',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, lookback_days: 1 },
  badConfig: { api_key: 'wrong' },
  badMessage: /ilert refused the API key \(Invalid API key\)/,
  streams: ['alerts', 'alert_sources', 'escalation_policies', 'schedules', 'users', 'teams', 'services', 'incidents'],
  first: { alerts: 230, alert_sources: 1, escalation_policies: 1, schedules: 1, users: 2, teams: 1, services: 1, incidents: 1 },
  // Alerts from a day before the saved cursor (25 hourly alerts, the new one); the rest whole.
  second: { alerts: 26, alert_sources: 1, escalation_policies: 1, schedules: 1, users: 2, teams: 1, services: 1, incidents: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/alerts' && r.query.get('start-index') === '200' && r.query.get('max-results') === '100'));
    const [a] = await warehouse('SELECT status, alert_source_id::INTEGER AS alert_source_id, alert_key FROM raw.alerts WHERE id = 229');
    assert.deepEqual(a, { status: 'ACCEPTED', alert_source_id: 5, alert_key: 'disk-228' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.alerts'), 231);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE role = 'RESPONDER'"), 1);
  },
});
