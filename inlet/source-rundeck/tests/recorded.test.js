'use strict';
// End to end against recorded Rundeck answers (tests/recorded/rundeckApi.js,
// sample data written by hand in the shape of Rundeck's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// execution and a running one that ended, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRundeckApi, ORIGIN } = require('./recorded/rundeckApi');
const connector = require('../main');

const api = createRundeckApi();

runRecordedApiSuite({
  name: 'Rundeck',
  type: 'source-rundeck',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/41 `, api_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, api_token: 'wrong' },
  badMessage: /Rundeck refused the API token \(\(Token:Exam\*\*\*\*\) is not authorized/,
  streams: ['projects', 'jobs', 'executions'],
  first: { projects: 2, jobs: 2, executions: 1203 },
  // Executions that ended from the saved end time on: the last one again, the new one and the one that was running.
  second: { projects: 2, jobs: 2, executions: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/41/project/ops/executions' && r.query.get('offset') === '1000'));
    assert.ok(requests.some((r) => r.path === '/api/41/project/data%20team/jobs'));
    const [e] = await warehouse('SELECT status, job_id, failed_nodes FROM raw.executions WHERE id = 8');
    assert.deepEqual(e, { status: 'failed', job_id: 'job-1', failed_nodes: '["web1"]' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.executions WHERE id = 1 AND status = 'succeeded'"), 1);
  },
});
