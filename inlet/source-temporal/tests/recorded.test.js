'use strict';
// End to end against recorded Temporal answers (tests/recorded/temporalApi.js,
// sample data written by hand in the shape of Temporal's HTTP API, not
// captured from a real service): check, discover, a first sync of every
// stream into a DuckDB warehouse (three pages of workflows, with one 503
// answer on the way), then a workflow that failed, a new one and a paused
// schedule, and a second sync that reads one day back.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTemporalApi, ORIGIN } = require('./recorded/temporalApi');
const connector = require('../main');

const api = createTemporalApi();

runRecordedApiSuite({
  name: 'Temporal',
  type: 'source-temporal',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, api_key: ` ${api.key} `, namespace: ' default ', start_date: '2026-12-01', lookback_days: 1 },
  badConfig: { url: ORIGIN, api_key: 'wrong', namespace: 'default' },
  badMessage: /Temporal refused the API key \(Request unauthorized\.\)/,
  streams: ['namespaces', 'workflows', 'schedules'],
  first: { namespaces: 2, workflows: 230, schedules: 1 },
  // Workflows from one day before the last start saved.
  second: { namespaces: 2, workflows: 50, schedules: 1 },
  after: async ({ warehouse, n }) => {
    const [w] = await warehouse("SELECT status, history_length::INTEGER AS history_length, workflow_type, close_time IS NOT NULL AS closed FROM raw.workflows WHERE workflow_id = 'order-230'");
    assert.deepEqual(w, { status: 'FAILED', history_length: 20, workflow_type: 'OrderWorkflow', closed: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.workflows'), 231);
    assert.equal(await n("SELECT count(*) AS n FROM raw.workflows WHERE parent_workflow_id = 'batch-1'"), 23);
    const [ns] = await warehouse("SELECT state, retention FROM raw.namespaces WHERE name = 'billing'");
    assert.deepEqual(ns, { state: 'REGISTERED', retention: '604800s' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.schedules WHERE paused'), 1);
    assert.match(api.queries[0], /^StartTime >= "2026-12-01T00:00:00(\.000)?Z" ORDER BY StartTime ASC$/);
  },
});
