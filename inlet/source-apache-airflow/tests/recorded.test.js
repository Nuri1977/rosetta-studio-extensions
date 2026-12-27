'use strict';
// End to end against recorded Apache Airflow answers (tests/recorded/airflowApi.js,
// sample data written by hand in the shape of Airflow 2's REST API reference,
// not captured from a real deployment): check, discover, a first sync of every
// stream into a DuckDB warehouse (three pages of DAG runs, with one 503 answer
// on the way), then a run that finished, a new run and a fixed DAG file, and
// a second sync that reads two days back.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAirflowApi, ORIGIN } = require('./recorded/airflowApi');
const connector = require('../main');

const api = createAirflowApi();

runRecordedApiSuite({
  name: 'Apache Airflow',
  type: 'source-apache-airflow',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, username: ` ${api.user} `, password: api.password, start_date: '2026-12-01', lookback_days: 2 },
  badConfig: { url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /Airflow refused the sign-in \(Unauthorized\)/,
  streams: ['dags', 'dag_runs', 'task_instances', 'pools', 'import_errors'],
  first: { dags: 3, dag_runs: 205, task_instances: 12, pools: 1, import_errors: 1 },
  // Runs and task instances from two days before the last start saved.
  second: { dags: 3, dag_runs: 50, task_instances: 14, pools: 1, import_errors: 0 },
  after: async ({ warehouse, n }) => {
    const [r] = await warehouse("SELECT state, end_date IS NOT NULL AS ended FROM raw.dag_runs WHERE dag_run_id = 'scheduled__2026-12-09T13:00:00+00:00'");
    assert.deepEqual(r, { state: 'success', ended: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.dag_runs'), 206);
    assert.equal(await n('SELECT count(*) AS n FROM raw.task_instances WHERE map_index = -1'), 14);
    assert.equal(await n('SELECT count(*) AS n FROM raw.dags WHERE is_paused'), 1);
  },
});
