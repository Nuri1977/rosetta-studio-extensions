'use strict';
// End to end against recorded iNaturalist answers
// (tests/recorded/inaturalistApi.js, sample data written by hand in the shape
// of the iNaturalist API documentation, not captured from the real service):
// check, discover, a first sync into a DuckDB warehouse (paging by id, and
// one rate limit answer on the way), then two changed observations and a new
// one, and a second, incremental sync from the last change seen.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createINaturalistApi, ORIGIN } = require('./recorded/inaturalistApi');
const connector = require('../main');

const DAY = 86400000;
const now = Date.now();
const api = createINaturalistApi(now);

runRecordedApiSuite({
  name: 'iNaturalist',
  type: 'source-inaturalist',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { place_ids: '6810', taxon_ids: '3, 20978', start_date: new Date(now - 30 * DAY).toISOString().slice(0, 10) },
  badConfig: { quality_grade: 'research' },
  badMessage: /places, taxa/,
  streams: ['observations', 'species_counts', 'places', 'taxa'],
  first: { observations: 450, species_counts: 40, places: 1, taxa: 2 },
  second: { observations: 4, species_counts: 40, places: 1, taxa: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/observations' && r.query.get('id_above') === '1400'), 'pages after the last id');
    assert.equal(await n('SELECT count(*) AS n FROM raw.observations'), 451);
    const [o] = await warehouse('SELECT taxon_name, user_login, latitude, longitude, photo_count, observed_on FROM raw.observations WHERE id = 1001');
    assert.deepEqual({ ...o, observed_on: String(o.observed_on).slice(0, 10) }, { taxon_name: 'Avis sample1', user_login: 'sampler', latitude: 41.99, longitude: 21.43, photo_count: 2n, observed_on: '2026-12-01' });
  },
});
