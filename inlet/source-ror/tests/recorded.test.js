'use strict';
// End to end against recorded ROR answers (tests/recorded/rorApi.js, sample
// data written by hand in the shape of the ROR REST API v2 documentation,
// not captured from the real service): check, discover, a first sync of the
// active organizations of two countries into a DuckDB warehouse (paging),
// then a new organization and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRorApi, ORIGIN } = require('./recorded/rorApi');
const connector = require('../main');

const api = createRorApi();

runRecordedApiSuite({
  name: 'ROR',
  type: 'source-ror',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { countries: 'mk, AL' },
  badConfig: { countries: 'Macedonia' },
  badMessage: /two-letter codes/,
  streams: ['organizations', 'relationships', 'external_ids'],
  first: { organizations: 55, relationships: 14, external_ids: 82 },
  second: { organizations: 56, relationships: 14, external_ids: 83 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/organizations' && r.query.get('page') === '3' && r.query.get('filter') === 'locations.geonames_details.country_code:MK,locations.geonames_details.country_code:AL,status:active'), 'reads the third page with the filter');
    assert.equal(await n("SELECT count(*) AS n FROM raw.organizations WHERE status <> 'active'"), 0);
    const [o] = await warehouse("SELECT name, country_code, city, website, established, last_modified FROM raw.organizations WHERE id = 'https://ror.org/0mk00007'");
    assert.deepEqual({ ...o, last_modified: String(o.last_modified) }, { name: 'Sample University MK 7', country_code: 'MK', city: 'Skopje', website: 'https://su7.example.mk', established: 1947n, last_modified: '2025-06-03' });
    const [r] = await warehouse("SELECT type, label FROM raw.relationships WHERE organization_id = 'https://ror.org/0al00008'");
    assert.deepEqual({ ...r }, { type: 'child', label: 'Sample Institute AL 8' });
  },
});
