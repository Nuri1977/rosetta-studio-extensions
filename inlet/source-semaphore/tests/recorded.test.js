'use strict';
// End to end against recorded Semaphore answers (tests/recorded/semaphoreApi.js,
// sample data written by hand in the shape of Semaphore's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new workflow and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSemaphoreApi, ORIGIN } = require('./recorded/semaphoreApi');
const connector = require('../main');

const api = createSemaphoreApi();

runRecordedApiSuite({
  name: 'Semaphore CI',
  type: 'source-semaphore',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { organization: ' https://acme.semaphoreci.com/ ', api_token: ` ${api.token} ` },
  badConfig: { organization: 'acme', api_token: 'wrong' },
  badMessage: /Semaphore refused the API token \(Unauthorized\)/,
  streams: ['projects', 'workflows', 'pipelines', 'notifications'],
  first: { projects: 2, workflows: 45, pipelines: 45, notifications: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { projects: 2, workflows: 46, pipelines: 46, notifications: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1alpha/pipelines' && r.query.get('page') === '2' && r.query.get('project_id') === 'prj-1'));
    const [p] = await warehouse("SELECT project_id AS p, result, epoch(done_at) - epoch(running_at) AS d FROM raw.pipelines WHERE ppl_id = 'prj-1-ppl4'");
    assert.deepEqual({ ...p, d: Number(p.d) }, { p: 'prj-1', result: 'FAILED', d: 37 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.projects WHERE repository_owner = 'example'"), 2);
    assert.equal(await n("SELECT count(*) AS n FROM raw.workflows WHERE triggered_by = 'API'"), 2);
  },
});
