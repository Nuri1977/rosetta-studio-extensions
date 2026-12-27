'use strict';
// End to end against recorded Argo CD answers (tests/recorded/argoCdApi.js,
// sample data written by hand in the shape of the Argo CD API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// deployment that makes an application healthy, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createArgoCdApi, ORIGIN } = require('./recorded/argoCdApi');
const connector = require('../main');

const api = createArgoCdApi();

runRecordedApiSuite({
  name: 'Argo CD',
  type: 'source-argo-cd',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/v1/ `, api_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, api_token: 'wrong' },
  badMessage: /Argo CD refused the API token \(invalid session: token is malformed\)/,
  streams: ['applications', 'application_history', 'projects', 'clusters', 'repositories'],
  first: { applications: 3, application_history: 3, projects: 1, clusters: 1, repositories: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { applications: 3, application_history: 4, projects: 1, clusters: 1, repositories: 1 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n("SELECT count(*) AS n FROM raw.applications WHERE health_status = 'Healthy'"), 3);
    const [a] = await warehouse("SELECT project, source_path AS p, destination_namespace AS ns, sync_policy->>'$.automated.prune' AS prune FROM raw.applications WHERE name = 'web'");
    assert.deepEqual({ ...a }, { project: 'default', p: 'apps/web', ns: 'web', prune: 'true' });
    const [h] = await warehouse("SELECT application_name AS a, revision FROM raw.application_history WHERE application_uid = 'uid-app-2' AND id = 1");
    assert.deepEqual({ ...h }, { a: 'worker', revision: 'ddd444' });
    assert.equal(await n('SELECT applications_count AS n FROM raw.clusters'), 3);
    for (const t of ['clusters', 'repositories']) {
      const cols = (await warehouse(`SELECT column_name AS c FROM information_schema.columns WHERE table_name = '${t}'`)).map((x) => x.c);
      assert.ok(!cols.includes('config') && !cols.includes('password'));
    }
  },
});
