'use strict';
// End to end against recorded Dependency-Track answers
// (tests/recorded/dependencyTrackApi.js, sample data written by hand in the
// shape of Dependency-Track's REST API documentation, not captured from a real
// server): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new component with
// a finding, a suppressed finding and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDependencyTrackApi, ORIGIN } = require('./recorded/dependencyTrackApi');
const connector = require('../main');

const api = createDependencyTrackApi();

runRecordedApiSuite({
  name: 'Dependency-Track',
  type: 'source-dependency-track',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Dependency-Track refused the API key/,
  streams: ['projects', 'components', 'findings', 'policy_violations', 'policies'],
  // Components and findings come from the active project only.
  first: { projects: 2, components: 2, findings: 2, policy_violations: 1, policies: 1 },
  second: { projects: 2, components: 3, findings: 3, policy_violations: 1, policies: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT f.vuln_id, f.suppressed, c.license_id FROM raw.findings f JOIN raw.components c ON c.uuid = f.component_uuid ORDER BY f.vuln_id");
    assert.deepEqual(rows.map((r) => [r.vuln_id, r.suppressed, r.license_id]), [['CVE-2021-23337', true, 'MIT'], ['CVE-2021-44906', false, 'MIT'], ['CVE-2024-29041', false, 'MIT']]);
    const [p] = await warehouse("SELECT critical::INTEGER AS critical, last_bom_import FROM raw.projects WHERE uuid = 'p1'");
    assert.equal(p.critical, 1);
    assert.match(new Date(p.last_bom_import).toISOString(), /^2026-12-20T10:00:00/);
  },
});
