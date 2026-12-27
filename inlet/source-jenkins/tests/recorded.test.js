'use strict';
// End to end against recorded Jenkins answers (tests/recorded/jenkinsApi.js,
// sample data written by hand in the shape of the Jenkins remote access API,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new running build and an empty queue, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJenkinsApi, ORIGIN } = require('./recorded/jenkinsApi');
const connector = require('../main');

const api = createJenkinsApi();

runRecordedApiSuite({
  name: 'Jenkins',
  type: 'source-jenkins',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/jenkins/ `, username: ` ${api.user}`, api_token: ` ${api.token} ` },
  badConfig: { base_url: `${ORIGIN}/jenkins`, username: api.user, api_token: 'wrong' },
  badMessage: /Jenkins refused the user name or API token/,
  streams: ['jobs', 'builds', 'nodes', 'views', 'queue_items'],
  first: { jobs: 3, builds: 5, nodes: 2, views: 2, queue_items: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { jobs: 3, builds: 6, nodes: 2, views: 2, queue_items: 0 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/jenkins/job/web%20app/api/json'));
    assert.ok(!requests.some((r) => r.path.startsWith('/jenkins/job/tools/')));
    const [b] = await warehouse("SELECT result, duration::INTEGER AS d, building FROM raw.builds WHERE job_name = 'web app' AND number = 2");
    assert.deepEqual({ ...b }, { result: 'FAILURE', d: 61002, building: false });
    assert.equal(await n("SELECT count(*) AS n FROM raw.builds WHERE job_name = 'api' AND building"), 1);
    const [j] = await warehouse("SELECT last_failed_build_number::INTEGER AS f, job_class AS c FROM raw.jobs WHERE name = 'web app'");
    assert.deepEqual({ ...j }, { f: 2, c: 'hudson.model.FreeStyleProject' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.nodes WHERE json_array_length(labels) = 2"), 1);
  },
});
