'use strict';
// End to end against recorded football-data.org answers
// (tests/recorded/footballApi.js, sample data written by hand in the shape of
// the football-data.org API v4 documentation, not captured from the real
// API): check, discover, a first sync of every stream for two competitions
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// match played and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFootballApi, ORIGIN, TOKEN } = require('./recorded/footballApi');
const connector = require('../main');

const api = createFootballApi();

runRecordedApiSuite({
  name: 'football-data.org',
  type: 'source-football-data',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${TOKEN} `, competitions: 'pl, CL', season: 2026 },
  badConfig: { api_token: 'wrong', competitions: 'PL' },
  badMessage: /football-data.org refused the token/,
  streams: ['competitions', 'teams', 'matches', 'standings', 'scorers'],
  first: { competitions: 2, teams: 3, matches: 3, standings: 3, scorers: 2 },
  second: { competitions: 2, teams: 3, matches: 3, standings: 3, scorers: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v4/competitions/CL/matches' && r.query.get('season') === '2026'), 'asks for the chosen season');
    const [m] = await warehouse('SELECT status, full_time_home, full_time_away, home_team FROM raw.matches WHERE id = 501');
    assert.deepEqual({ ...m }, { status: 'FINISHED', full_time_home: 2n, full_time_away: 1n, home_team: 'Manchester City FC' });
    const [s] = await warehouse("SELECT position, points, group_name FROM raw.standings WHERE competition = 'PL' AND team_id = 65");
    assert.deepEqual({ ...s }, { position: 2n, points: 36n, group_name: '' });
  },
});
