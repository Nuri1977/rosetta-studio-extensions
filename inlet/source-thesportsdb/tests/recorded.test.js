'use strict';
// End to end against recorded TheSportsDB answers (tests/recorded/sportsDbApi.js,
// sample data written by hand in the shape of the TheSportsDB documentation,
// not captured from the real API): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a played round and a second sync that reads the season again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSportsDbApi, ORIGIN, KEY } = require('./recorded/sportsDbApi');
const connector = require('../main');

const api = createSportsDbApi();

runRecordedApiSuite({
  name: 'TheSportsDB',
  type: 'source-thesportsdb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, league_ids: '4328, 4387', season: '2025-2026' },
  badConfig: { api_key: 'wrong', league_ids: '4328' },
  badMessage: /refused the key/,
  streams: ['leagues', 'seasons', 'teams', 'events'],
  first: { leagues: 3, seasons: 4, teams: 4, events: 4 },
  second: { leagues: 3, seasons: 4, teams: 4, events: 6 },
  after: async ({ warehouse }) => {
    const [e] = await warehouse("SELECT home_score, away_score, str_status, str_timestamp::VARCHAR AS t FROM raw.events WHERE id_event = '432802'");
    assert.deepEqual({ ...e }, { home_score: 2n, away_score: 0n, str_status: 'Match Finished', t: '2026-12-21 15:00:00+00' });
    const [n] = await warehouse('SELECT count(*)::INT AS n FROM raw.events WHERE home_score IS NULL');
    assert.equal(n.n, 2);
    const [t] = await warehouse("SELECT formed_year, stadium_capacity FROM raw.teams WHERE id_team = '43281'");
    assert.deepEqual({ ...t }, { formed_year: 1881n, stadium_capacity: 40000n });
  },
});
