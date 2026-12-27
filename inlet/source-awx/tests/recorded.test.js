'use strict';
// End to end against recorded AWX answers (tests/recorded/awxApi.js, sample
// data written by hand in the shape of AWX's API documentation, not captured
// from a real server): check, discover, a first sync of every stream into a
// DuckDB warehouse (two pages of jobs, with one rate limit answer on the way),
// then a new job and a changed one, and a second sync that reads only those.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAwxApi, ORIGIN } = require('./recorded/awxApi');
const connector = require('../main');

const api = createAwxApi();

runRecordedApiSuite({
  name: 'AWX',
  type: 'source-awx',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v2/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /AWX refused the token \(Authentication credentials were not provided\.\)/,
  streams: ['organizations', 'inventories', 'hosts', 'projects', 'job_templates', 'jobs'],
  first: { organizations: 1, inventories: 1, hosts: 3, projects: 1, job_templates: 2, jobs: 205 },
  // The jobs changed on the last day read (the cursor's day, read again) plus the new and changed job.
  second: { organizations: 1, inventories: 1, hosts: 3, projects: 1, job_templates: 2, jobs: 22 },
  after: async ({ warehouse, n }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.jobs'), 206);
    const [j] = await warehouse('SELECT status, failed FROM raw.jobs WHERE id = 1');
    assert.deepEqual(j, { status: 'failed', failed: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.hosts WHERE enabled'), 3);
  },
});
