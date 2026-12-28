'use strict';
// End to end against recorded Read the Docs answers
// (tests/recorded/readthedocsApi.js, sample data written by hand in the shape
// of the Read the Docs API v3 documentation, not captured from the real
// service): check, discover, a first sync of 105 projects (two pages), their
// versions and builds into a DuckDB warehouse, then a new build and a second
// sync that reads builds only from where the last one stopped.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createReadTheDocsApi, ORIGIN, TOKEN } = require('./recorded/readthedocsApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createReadTheDocsApi(today);

runRecordedApiSuite({
  name: 'Read the Docs',
  type: 'source-readthedocs',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: TOKEN, start_date: new Date(today - 30 * 86400000).toISOString().slice(0, 10) },
  badConfig: { token: 'short' },
  badMessage: /40 letters and digits/,
  streams: ['projects', 'versions', 'builds'],
  first: { projects: 105, versions: 210, builds: 315 },
  second: { projects: 105, versions: 210, builds: 106 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v3/projects/' && r.query.get('offset') === '100'), 'reads the second page of projects');
    const [p] = await warehouse("SELECT language, repository_url, documentation_url, users FROM raw.projects WHERE slug = 'sample-docs-7'");
    assert.equal(p.language, 'en');
    assert.equal(p.repository_url, 'https://github.com/example/docs-7');
    assert.deepEqual(JSON.parse(p.users), ['sample-maintainer']);
    const [b] = await warehouse('SELECT state, success, error, commit_url FROM raw.builds WHERE id = 702');
    assert.deepEqual([b.state, b.success, b.error], ['finished', false, 'Sample build error']);
    assert.equal(await n('SELECT count(*) AS n FROM raw.builds'), 316);
    assert.equal(await n("SELECT count(*) AS n FROM raw.versions WHERE project_slug = 'sample-docs-3' AND type = 'tag'"), 1);
  },
});
