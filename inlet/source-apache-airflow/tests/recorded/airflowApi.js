'use strict';
// Recorded Apache Airflow stable REST API (v1) for the tests, written by hand
// in the shape of Airflow 2's REST API reference; NOT captured from a real
// deployment. Every DAG and run in it is made up.
//
// Basic sign-in on /api/v1/…. Lists page with limit and offset and answer
// { <list>, total_entries }; ~ in a path means every DAG or every run, and
// start_date_gte keeps what started on or after a time.

const ORIGIN = 'https://airflow.example.com';
const USER = 'inlet';
const PASSWORD = 'recorded-password';
const T0 = Date.parse('2026-12-01T00:00:00Z');
const at = (h) => new Date(T0 + h * 3600000).toISOString().replace('.000Z', '+00:00');

const createAirflowApi = () => {
  let calls = 0;
  const dagIds = ['etl_orders', 'etl_customers', 'reports_daily'];
  const dags = dagIds.map((id, i) => ({ dag_id: id, dag_display_name: id, description: i === 2 ? null : `Loads ${id.slice(4)}`, is_paused: i === 2, is_active: true, is_subdag: false, has_import_errors: false, fileloc: `/opt/airflow/dags/${id}.py`, owners: ['data'], tags: [{ name: 'etl' }], schedule_interval: { __type: 'CronExpression', value: '0 * * * *' }, timetable_description: 'At 0 minutes past the hour', max_active_runs: 1, max_active_tasks: 16, next_dagrun: '2026-12-27T11:00:00+00:00', last_parsed_time: '2026-12-27T10:30:00+00:00' }));
  const run = (k) => ({ dag_id: dagIds[k % 2], dag_run_id: `scheduled__${at(k)}`, run_type: 'scheduled', state: 'success', logical_date: at(k - 1), execution_date: at(k - 1), start_date: at(k), end_date: at(k + 0.25), data_interval_start: at(k - 1), data_interval_end: at(k), last_scheduling_decision: at(k + 0.25), external_trigger: false, conf: {}, note: null });
  const runs = Array.from({ length: 205 }, (_, i) => run(i + 1));
  runs[204] = { ...runs[204], state: 'running', end_date: null };
  const ti = (k, task) => ({ dag_id: dagIds[k % 2], dag_run_id: `scheduled__${at(k)}`, task_id: task, map_index: -1, state: 'success', try_number: 1, max_tries: 2, operator: task === 'extract' ? 'PythonOperator' : 'SQLExecuteQueryOperator', start_date: at(k), end_date: at(k + 0.1), duration: 360.5, queued_when: at(k), hostname: 'worker-1', unixname: 'airflow', pool: 'default_pool', queue: 'default', priority_weight: 2, executor_config: '{}' });
  const tis = [];
  for (let k = 200; k <= 205; k += 1) tis.push(ti(k, 'extract'), ti(k, 'load'));
  const pools = [{ name: 'default_pool', slots: 128, occupied_slots: 1, running_slots: 1, queued_slots: 0, scheduled_slots: 0, deferred_slots: 0, open_slots: 127, include_deferred: false, description: 'Default pool' }];
  const importErrors = [{ import_error_id: 4, filename: '/opt/airflow/dags/broken.py', timestamp: '2026-12-26T09:00:00+00:00', stack_trace: 'ModuleNotFoundError: No module named pandas_gbq' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASSWORD}`).toString('base64')}`) return { status: 401, json: { type: 'https://airflow.apache.org/docs/apache-airflow/2.10.4/stable-rest-api-ref.html#section/Errors/Unauthenticated', title: 'Unauthorized', detail: null, status: 401 } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { title: 'Service Unavailable', status: 503 } };
    const limit = Number(req.query.get('limit') || 100);
    const offset = Number(req.query.get('offset') || 0);
    const since = req.query.get('start_date_gte');
    const list = (rows, field) => {
      const kept = rows.filter((r) => !since || (r.start_date && Date.parse(r.start_date) >= Date.parse(since)));
      return { json: { [field]: kept.slice(offset, offset + limit), total_entries: kept.length } };
    };
    switch (req.path) {
      case '/api/v1/dags': return list(dags, 'dags');
      case '/api/v1/dags/~/dagRuns': return list([...runs].sort((a, b) => a.start_date.localeCompare(b.start_date)), 'dag_runs');
      case '/api/v1/dags/~/dagRuns/~/taskInstances': return list(tis, 'task_instances');
      case '/api/v1/pools': return list(pools, 'pools');
      case '/api/v1/importErrors': return list(importErrors, 'import_errors');
      default: return { status: 404, json: { title: 'Not Found', detail: 'The requested URL was not found on the server.', status: 404 } };
    }
  };
  const advance = () => { runs[204] = { ...runs[204], state: 'success', end_date: at(205.5) }; runs.push(run(206)); tis.push(ti(206, 'extract'), ti(206, 'load')); importErrors.length = 0; };
  return { handler, user: USER, password: PASSWORD, advance };
};

module.exports = { createAirflowApi, ORIGIN };
