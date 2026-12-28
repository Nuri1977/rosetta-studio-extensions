'use strict';
// End to end against a recorded CKAN Action API (tests/recorded/ckanApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from a real portal): check, discover, a first sync into a DuckDB warehouse,
// then a changed dataset and a new one and a second sync that reads only the
// datasets changed since the saved time. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCkanApi, ORIGIN } = require('./recorded/ckanApi');
const connector = require('../main');

const api = createCkanApi();

runRecordedApiSuite({
  name: 'CKAN',
  type: 'source-ckan',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { site_url: `${ORIGIN}/catalog/` },
  badConfig: { site_url: 'ckan.example.org/wrong' },
  badMessage: /There is no CKAN API at https:\/\/ckan.example.org\/wrong/,
  streams: ['datasets', 'resources', 'organizations', 'groups'],
  first: { datasets: 3, resources: 4, organizations: 1, groups: 2 },
  second: { datasets: 3, resources: 4, organizations: 1, groups: 2 },
  after: async ({ warehouse }) => {
    const [d] = await warehouse("SELECT title, metadata_modified::VARCHAR AS m, organization_name AS o FROM raw.datasets WHERE id = 'pkg-1' ORDER BY m DESC LIMIT 1");
    assert.deepEqual({ ...d }, { title: 'Dataset 1 (revised)', m: '2026-12-20 11:00:00+00', o: 'demo-office' });
    const [r] = await warehouse("SELECT package_id, size::INT AS s FROM raw.resources WHERE id = 'res-1-2'");
    assert.deepEqual({ ...r }, { package_id: 'pkg-1', s: 2048 });
  },
});
