'use strict';
// End to end against recorded Jolpica F1 answers
// (tests/recorded/jolpica-f1Api.js, sample data written by hand in the shape
// of the Jolpica F1 API documentation, not captured from the real service):
// check, discover, a first sync of seasons, circuits, drivers, teams and the
// races and results of the seasons from 2022 on into a DuckDB warehouse
// (results paged by result), then a new season and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJolpicaApi, ORIGIN } = require('./recorded/jolpica-f1Api');
const connector = require('../main');

const api = createJolpicaApi();

runRecordedApiSuite({
  name: 'Jolpica F1',
  type: 'source-jolpica-f1',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { from_season: 2022 },
  badConfig: { from_season: 1900 },
  badMessage: /start in 1950/,
  streams: ['seasons', 'circuits', 'drivers', 'constructors', 'races', 'race_results'],
  first: { seasons: 6, circuits: 10, drivers: 6, constructors: 3, races: 46, race_results: 276 },
  second: { seasons: 7, circuits: 10, drivers: 6, constructors: 3, races: 66, race_results: 396 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/ergast/f1/2023/results.json' && r.query.get('offset') === '100' && r.query.get('limit') === '100'), 'reads the second page of results');
    assert.ok(!requests.some((r) => r.path.startsWith('/ergast/f1/2021/')), 'skips seasons before the first one');
    assert.equal(await n('SELECT count(*) AS n FROM raw.race_results WHERE season = 2023'), 120);
    const [r] = await warehouse("SELECT points, constructor_id, time_millis, fastest_lap_rank FROM raw.race_results WHERE season = 2022 AND round = 7 AND driver_id = 'sample_two'");
    assert.deepEqual({ ...r }, { points: 18, constructor_id: 'blue_sample', time_millis: 5401000n, fastest_lap_rank: 2n });
    const [c] = await warehouse("SELECT lat, lng, country FROM raw.circuits WHERE circuit_id = 'circuit_3'");
    assert.deepEqual({ ...c }, { lat: 45.5, lng: 9.2, country: 'Italy' });
  },
});
