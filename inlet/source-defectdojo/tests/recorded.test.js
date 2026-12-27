'use strict';
// End to end against recorded DefectDojo answers (tests/recorded/defectdojoApi.js,
// sample data written by hand in the shape of DefectDojo's API v2
// documentation, not captured from a real server): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a mitigated and a new finding and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDefectdojoApi, ORIGIN } = require('./recorded/defectdojoApi');
const connector = require('../main');

const api = createDefectdojoApi();

runRecordedApiSuite({
  name: 'DefectDojo',
  type: 'source-defectdojo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v2/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /DefectDojo refused the API key/,
  streams: ['product_types', 'products', 'engagements', 'tests', 'findings', 'endpoints', 'users'],
  first: { product_types: 1, products: 2, engagements: 1, tests: 1, findings: 3, endpoints: 1, users: 1 },
  // Every stream is read whole each time.
  second: { product_types: 1, products: 2, engagements: 1, tests: 1, findings: 4, endpoints: 1, users: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT f.severity, f.active FROM raw.findings f JOIN raw.tests t ON t.id = f.test JOIN raw.engagements e ON e.id = t.engagement WHERE e.product = 1 ORDER BY f.id");
    assert.deepEqual(rows.map((r) => [r.severity, r.active]), [['High', false], ['Medium', true], ['Low', true], ['Critical', true]]);
  },
});
