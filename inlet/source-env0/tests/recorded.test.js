'use strict';
// End to end against recorded env0 answers (tests/recorded/env0Api.js,
// sample data written by hand in the shape of env0's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new environment and a renamed project and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEnv0Api, ORIGIN } = require('./recorded/env0Api');
const connector = require('../main');

const api = createEnv0Api();

runRecordedApiSuite({
  name: 'env0',
  type: 'source-env0',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { key_id: ` ${api.id} `, key_secret: ` ${api.secret} ` },
  badConfig: { key_id: api.id, key_secret: 'wrong' },
  badMessage: /env0 refused the API key \(Unauthorized\)/,
  streams: ['organizations', 'projects', 'environments', 'templates'],
  first: { organizations: 2, projects: 2, environments: 131, templates: 1 },
  second: { organizations: 2, projects: 2, environments: 132, templates: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/environments' && r.query.get('organizationId') === 'org-1' && r.query.get('offset') === '100'), 'pages environments');
    const [e] = await warehouse("SELECT organization_id AS o, latest_deployment_status AS s, is_archived AS a FROM raw.environments WHERE id = 'env-org-1-5'");
    assert.deepEqual({ ...e }, { o: 'org-1', s: 'SUCCESS', a: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.projects WHERE name = 'Project 1, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.templates WHERE json_array_length(project_ids) = 2"), 1);
  },
});
