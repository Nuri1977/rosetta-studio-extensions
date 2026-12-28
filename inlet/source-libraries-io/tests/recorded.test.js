'use strict';
// End to end against recorded Libraries.io answers
// (tests/recorded/libraries-ioApi.js, sample data written by hand in the
// shape of the Libraries.io API documentation, not captured from the real
// service): check, discover, a first sync of three packages (one scoped),
// their versions and dependencies and a search cut at 250 results into a
// DuckDB warehouse, then a new release and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLibrariesIoApi, ORIGIN, KEY } = require('./recorded/libraries-ioApi');
const connector = require('../main');

const api = createLibrariesIoApi();

runRecordedApiSuite({
  name: 'Libraries.io',
  type: 'source-libraries-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, packages: 'npm/react, PyPI/requests, npm/@babel/core', search: 'dataframe', platforms: 'Pypi', max_results: 250 },
  badConfig: { api_key: KEY, packages: 'react' },
  badMessage: /platform\/name/,
  streams: ['projects', 'project_versions', 'dependencies', 'search_results'],
  first: { projects: 3, project_versions: 36, dependencies: 3 + 4 + 5, search_results: 300 },
  second: { projects: 3, project_versions: 39, dependencies: 12, search_results: 300 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/npm/%40babel%2Fcore'), 'asks for a scoped package with its name encoded');
    assert.ok(requests.some((r) => r.path === '/api/search' && r.query.get('page') === '3' && r.query.get('platforms') === 'Pypi'), 'pages through the search');
    const [p] = await warehouse("SELECT platform, language, latest_release_number, normalized_licenses FROM raw.projects WHERE name = 'requests'");
    assert.deepEqual([p.platform, p.language, p.latest_release_number, JSON.parse(p.normalized_licenses)], ['Pypi', 'Python', '1.12.0', ['MIT']]);
    const [d] = await warehouse("SELECT version, requirements, kind, outdated FROM raw.dependencies WHERE name = '@babel/core' AND dependency_name = 'sample-dep-1'");
    assert.deepEqual({ ...d }, { version: '1.12.0', requirements: '^1.0.0', kind: 'Development', outdated: true });
  },
});
