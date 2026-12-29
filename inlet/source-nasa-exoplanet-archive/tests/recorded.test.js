'use strict';
// End to end against a recorded NASA Exoplanet Archive TAP service
// (tests/recorded/nasaExoplanetArchiveApi.js, sample data written by hand in
// the shape of the documented service, not captured from the real one):
// check, discover, a first sync into a DuckDB warehouse from a start date, then
// a changed planet, a new one and a second sync from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNasaExoplanetArchiveApi, ORIGIN } = require('./recorded/nasaExoplanetArchiveApi');
const connector = require('../main');

const api = createNasaExoplanetArchiveApi();

runRecordedApiSuite({
  name: 'NASA Exoplanet Archive',
  type: 'source-nasa-exoplanet-archive',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: '2020-01-01', solutions: false },
  streams: ['planets', 'stellar_hosts'],
  first: { planets: 2, stellar_hosts: 2 },
  second: { planets: 2, stellar_hosts: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT pl_name, pl_rade, rowupdate::VARCHAR AS d, disc_year::INTEGER AS y FROM raw.planets ORDER BY pl_name');
    assert.deepEqual(rows.map((r) => r.pl_name), ['K2-100 b', 'TOI-700 d', 'TOI-9999 b']);
    assert.equal(rows[1].pl_rade, 1.19);
    assert.equal(rows[1].d, '2026-12-20');
    assert.equal(rows[0].y, 2016);
  },
});
