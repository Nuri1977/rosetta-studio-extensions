'use strict';
// End to end against recorded data.police.uk answers
// (tests/recorded/police-ukApi.js, sample data written by hand in the shape
// of the data.police.uk API documentation, not captured from the real
// service): check, discover, a first sync of the months published since a
// start month, the street crimes and stop and searches of a point in each,
// and the forces into a DuckDB warehouse, then a newly published month and
// a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPoliceUkApi, ORIGIN } = require('./recorded/police-ukApi');
const connector = require('../main');

const api = createPoliceUkApi(Date.now());
// published months 2 to 5 back (5, 4, 3, 2); month 3 back has no stop and search data
const crimes = (backs) => backs.reduce((s, b) => s + 20 + b, 0);

runRecordedApiSuite({
  name: 'Police UK',
  type: 'source-police-uk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { area: '52.629729, -1.131592', start_month: api.month(5) },
  badConfig: { area: 'Leicester' },
  badMessage: /latitude,longitude/,
  streams: ['available_months', 'street_crimes', 'stop_and_searches', 'forces'],
  first: { available_months: 36, street_crimes: crimes([5, 4, 3, 2]), stop_and_searches: 12, forces: 2 },
  second: { available_months: 36, street_crimes: crimes([5, 4, 3, 2, 1]), stop_and_searches: 16, forces: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/crimes-street/all-crime' && r.query.get('lat') === '52.629729' && r.query.get('lng') === '-1.131592' && r.query.get('date') === api.month(1)), 'asks for the new month at the point');
    assert.ok(!requests.some((r) => r.path === '/api/stops-street' && r.query.get('date') === api.month(3)), 'skips a month without stop and search data');
    const [c] = await warehouse(`SELECT category, latitude, street_name, outcome_category, persistent_id, context FROM raw.street_crimes WHERE id = ${api.month(2).replace('-', '')}003`);
    assert.deepEqual({ ...c }, { category: 'burglary', latitude: 52.6297, street_name: 'On or near Sample Street', outcome_category: 'Under investigation', persistent_id: `persist${api.month(2)}3`, context: null });
    assert.equal(await n("SELECT count(*) AS n FROM raw.stop_and_searches WHERE outcome = 'Arrest'"), 8);
  },
});
