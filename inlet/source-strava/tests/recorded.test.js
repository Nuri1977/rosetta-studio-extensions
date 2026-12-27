'use strict';
// End to end against recorded Strava answers (tests/recorded/stravaApi.js,
// sample data written by hand in the shape of Strava's API documentation,
// not captured from a real account): check (with the refresh-token sign-in),
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new activity and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStravaApi, ORIGIN } = require('./recorded/stravaApi');
const connector = require('../main');

const api = createStravaApi();
const config = { client_id: api.clientId, client_secret: api.clientSecret, refresh_token: ` ${api.refresh} `, start_date: '2025-12-01' };

runRecordedApiSuite({
  name: 'Strava',
  type: 'source-strava',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config,
  badConfig: { ...config, refresh_token: 'expired' },
  badMessage: /The sign-in was refused \(400\)/,
  streams: ['athlete', 'activities', 'athlete_stats', 'clubs'],
  first: { athlete: 1, activities: 450, athlete_stats: 1, clubs: 2 },
  second: { athlete: 1, activities: 1, athlete_stats: 1, clubs: 2 },
  after: async ({ n, warehouse, requests }) => {
    const acts = requests.filter((r) => r.path === '/api/v3/athlete/activities');
    assert.ok(acts.some((r) => r.query.get('page') === '3'), 'pages through the activities');
    assert.ok(acts.some((r) => r.query.get('after') === String(Date.UTC(2026, 0, 1, 6) / 1000 + 449 * 6 * 3600)), 'reads after the newest start time');
    const [a] = await warehouse("SELECT name AS m, distance::DOUBLE AS d, strftime(start_date, '%Y-%m-%d %H:%M') AS s, start_date_local AS l FROM raw.activities WHERE id = 1000450");
    assert.deepEqual({ ...a }, { m: 'Morning Run 450', d: 5450, s: '2026-04-23 18:00', l: '2026-04-23T19:00:00Z' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.activities WHERE sport_type = 'Ride'"), 113);
    assert.equal(await n("SELECT (ytd_run_totals->>'count')::INT AS n FROM raw.athlete_stats WHERE athlete_id = 777"), 340);
  },
});
