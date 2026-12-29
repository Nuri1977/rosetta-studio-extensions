'use strict';
// End to end against a recorded food hygiene rating API
// (tests/recorded/foodHygieneRatingsApi.js, sample data written by hand in the
// shape of the documented API, not captured from the real service): check,
// discover, a first sync into a DuckDB warehouse (establishments over two
// pages), then a changed rating and a second sync that brings it in.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFoodHygieneRatingsApi, ORIGIN } = require('./recorded/foodHygieneRatingsApi');
const connector = require('../main');

const api = createFoodHygieneRatingsApi();

runRecordedApiSuite({
  name: 'FSA Food Hygiene Ratings',
  type: 'source-food-hygiene-ratings',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { local_authorities: '197' },
  streams: ['authorities', 'regions', 'business_types', 'ratings', 'establishments'],
  first: { authorities: 1, regions: 2, business_types: 1, ratings: 1, establishments: 1003 },
  second: { authorities: 1, regions: 2, business_types: 1, ratings: 1, establishments: 1003 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT rating_value, hygiene_score::INTEGER AS h, rating_date::VARCHAR AS d FROM raw.establishments WHERE fhrs_id = 500001');
    assert.deepEqual(rows, [{ rating_value: '4', h: 5, d: '2026-11-02' }]);
    const a = await warehouse("SELECT count(*)::INTEGER AS n FROM raw.establishments WHERE rating_value = 'AwaitingInspection' AND rating_date IS NULL");
    assert.equal(a[0].n, 21);
  },
});
