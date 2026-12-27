'use strict';
// End to end against recorded dbt Cloud answers (tests/recorded/dbtCloudApi.js,
// sample data written by hand in the shape of dbt Cloud's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a new
// run and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDbtCloudApi, ORIGIN } = require('./recorded/dbtCloudApi');
const connector = require('../main');

const api = createDbtCloudApi();

runRecordedApiSuite({
  name: 'dbt Cloud',
  type: 'source-dbt-cloud',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_url: `${ORIGIN}/`, account_id: ` ${api.account} `, api_token: api.token },
  badConfig: { account_id: api.account, api_token: 'wrong' },
  badMessage: /dbt Cloud refused the token/,
  streams: ['projects', 'environments', 'jobs', 'runs', 'users'],
  first: { projects: 1, environments: 2, jobs: 1, runs: 2, users: 1 },
  second: { projects: 1, environments: 2, jobs: 1, runs: 3, users: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT id::INTEGER AS id, status_humanized, job_id::INTEGER AS job_id, finished_at::VARCHAR AS f FROM raw.runs ORDER BY id');
    assert.deepEqual(rows.map((r) => [r.id, r.status_humanized, r.job_id]), [[9001, 'Success', 301], [9002, 'Error', 301], [9003, 'Success', 301]]);
    assert.match(rows[0].f, /^2026-12-25 02:12:00/);
  },
});
