'use strict';
// End to end against recorded Argo Workflows answers (tests/recorded/argoApi.js,
// sample data written by hand in the shape of the Argo Server's API reference,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (two pages of workflows, an empty archive,
// with one 503 answer on the way), then an archived workflow, a failed one and
// a new one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createArgoApi, ORIGIN } = require('./recorded/argoApi');
const connector = require('../main');

const api = createArgoApi();

runRecordedApiSuite({
  name: 'Argo Workflows',
  type: 'source-argo-workflows',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: `Bearer ${api.token}`, namespace: ' argo ', include_archived: true },
  badConfig: { url: ORIGIN, token: 'wrong', namespace: 'argo' },
  badMessage: /Argo Workflows refused the token \(token not valid/,
  streams: ['workflows', 'workflow_templates', 'cron_workflows', 'archived_workflows'],
  first: { workflows: 130, workflow_templates: 1, cron_workflows: 2, archived_workflows: 0 },
  second: { workflows: 130, workflow_templates: 1, cron_workflows: 2, archived_workflows: 1 },
  after: async ({ warehouse, n }) => {
    const [w] = await warehouse("SELECT phase, progress, finished_at IS NOT NULL AS done, resources_duration->>'cpu' AS cpu FROM raw.workflows WHERE name = 'etl-130'");
    assert.deepEqual(w, { phase: 'Failed', progress: '3/3', done: true, cpu: '45' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.workflows WHERE workflow_template = 'etl'"), 65);
    const rows = await warehouse('SELECT name, schedule, suspend FROM raw.cron_workflows ORDER BY name');
    assert.deepEqual(rows, [{ name: 'nightly', schedule: '0 2 * * *', suspend: false }, { name: 'weekly', schedule: '0 3 * * 1, 0 3 * * 4', suspend: true }]);
    assert.equal(await n("SELECT count(*) AS n FROM raw.archived_workflows WHERE uid = 'wf-0001'"), 1);
  },
});
