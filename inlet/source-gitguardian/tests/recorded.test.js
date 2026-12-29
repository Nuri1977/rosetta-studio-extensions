'use strict';
// End to end against recorded GitGuardian answers
// (tests/recorded/gitguardianApi.js, sample data written by hand in the shape
// of GitGuardian's API documentation, not captured from a real workspace):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new and a resolved incident and a
// second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGitguardianApi, ORIGIN } = require('./recorded/gitguardianApi');
const connector = require('../main');

const api = createGitguardianApi();

runRecordedApiSuite({
  name: 'GitGuardian',
  type: 'source-gitguardian',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, region: 'us' },
  badConfig: { api_key: 'wrong' },
  badMessage: /GitGuardian refused the API key \(Invalid API key\.\)/,
  streams: ['secret_incidents', 'sources', 'members'],
  first: { secret_incidents: 230, sources: 4, members: 2 },
  second: { secret_incidents: 231, sources: 4, members: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/incidents/secrets' && r.query.get('cursor')), 'follows the Link header');
    const [i] = await warehouse("SELECT detector_name AS d, detector_group AS g, status AS s, assignee_email AS a FROM raw.secret_incidents WHERE id = 501");
    assert.deepEqual({ ...i }, { d: 'aws_iam', g: 'AWS Keys', s: 'ASSIGNED', a: 'm2@acme.example' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.secret_incidents WHERE id = 500 AND status = 'RESOLVED'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.sources WHERE health = 'at_risk' AND last_scan_status = 'finished'"), 1);
  },
});
