'use strict';
// End to end against recorded SonarCloud answers (tests/recorded/sonarCloudApi.js,
// sample data written by hand in the shape of SonarCloud's Web API documentation,
// not captured from a real organization): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then a
// new issue and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSonarCloudApi, ORIGIN } = require('./recorded/sonarCloudApi');
const connector = require('../main');

const api = createSonarCloudApi();

runRecordedApiSuite({
  name: 'SonarCloud',
  type: 'source-sonarcloud',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} `, organization: api.org },
  badConfig: { token: 'wrong', organization: api.org },
  badMessage: /SonarCloud refused the token \(Authentication is required\)/,
  streams: ['projects', 'issues', 'quality_gates'],
  first: { projects: 2, issues: 215, quality_gates: 2 },
  // Every stream is read whole again, with the new issue.
  second: { projects: 2, issues: 216, quality_gates: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/issues/search' && r.query.get('p') === '3'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.issues WHERE type = 'BUG'"), 72);
    const [r] = await warehouse("SELECT name AS g FROM raw.quality_gates WHERE is_default");
    assert.deepEqual({ ...r }, { g: 'Sonar way' });
  },
});
