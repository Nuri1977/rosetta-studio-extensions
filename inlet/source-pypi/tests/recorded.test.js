'use strict';
// End to end against recorded PyPI answers (tests/recorded/pypiApi.js,
// sample data written by hand in the shape of the PyPI JSON API documentation,
// not captured from the real API): check, discover, a first sync of every
// stream into a DuckDB warehouse, then a new release and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPypiApi, ORIGIN } = require('./recorded/pypiApi');
const connector = require('../main');

const api = createPypiApi();

runRecordedApiSuite({
  name: 'PyPI',
  type: 'source-pypi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { projects: 'Demo-HTTP, tiny-tool' },
  badConfig: { projects: 'no-such-project' },
  badMessage: /PyPI has no project no-such-project/,
  streams: ['projects', 'releases', 'files', 'vulnerabilities'],
  first: { projects: 2, releases: 4, files: 5, vulnerabilities: 1 },
  second: { projects: 2, releases: 5, files: 7, vulnerabilities: 1 },
  after: async ({ warehouse }) => {
    const [p] = await warehouse("SELECT version, release_count, requires_dist FROM raw.projects WHERE name = 'demo-http'");
    assert.deepEqual({ ...p, requires_dist: JSON.parse(p.requires_dist) }, { version: '1.2.0', release_count: 4n, requires_dist: ['idna>=2'] });
    const [r] = await warehouse("SELECT yanked, yanked_reason, has_wheel, has_sdist, total_size FROM raw.releases WHERE project = 'demo-http' AND version = '0.9.0'");
    assert.deepEqual({ ...r }, { yanked: true, yanked_reason: 'Broken build', has_wheel: false, has_sdist: true, total_size: 2000n });
    const [v] = await warehouse('SELECT project, fixed_in FROM raw.vulnerabilities');
    assert.deepEqual({ ...v, fixed_in: JSON.parse(v.fixed_in) }, { project: 'demo-http', fixed_in: ['1.1.0'] });
  },
});
