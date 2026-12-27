'use strict';
// End to end against recorded SonarQube answers (tests/recorded/sonarqubeApi.js,
// sample data written by hand in the shape of SonarQube's Web API
// documentation, not captured from a real server): check, discover, a first
// sync of every stream into a DuckDB warehouse (two pages of issues for one
// project, with one 503 answer on the way), then a new issue and a closed one,
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSonarqubeApi, ORIGIN } = require('./recorded/sonarqubeApi');
const connector = require('../main');

const api = createSonarqubeApi();

runRecordedApiSuite({
  name: 'SonarQube',
  type: 'source-sonarqube',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /SonarQube refused the token/,
  streams: ['projects', 'issues', 'measures', 'quality_gate_status', 'users'],
  first: { projects: 2, issues: 523, measures: 6, quality_gate_status: 2, users: 3 },
  // Every stream is read whole each time.
  second: { projects: 2, issues: 524, measures: 6, quality_gate_status: 2, users: 3 },
  after: async ({ warehouse, n }) => {
    const [i] = await warehouse("SELECT status, resolution, tags->>0 AS tag, creation_date FROM raw.issues WHERE key = 'AXacme-api-0001'");
    assert.deepEqual({ ...i, creation_date: new Date(i.creation_date).toISOString() }, { status: 'CLOSED', resolution: 'FIXED', tag: 'unused', creation_date: '2026-11-02T09:00:00.000Z' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.measures WHERE project = 'acme-api' AND metric = 'ncloc' AND value = '520'"), 1);
    const [g] = await warehouse("SELECT status FROM raw.quality_gate_status WHERE project = 'acme-api'");
    assert.deepEqual(g, { status: 'ERROR' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE active'), 2);
  },
});
