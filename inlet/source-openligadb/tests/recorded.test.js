'use strict';
// End to end against a recorded OpenLigaDB API (tests/recorded/openligadbApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse, then a match that ends and a second sync that reads the
// season again with its end result.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenligadbApi, ORIGIN } = require('./recorded/openligadbApi');
const connector = require('../main');

const api = createOpenligadbApi();

runRecordedApiSuite({
  name: 'OpenLigaDB',
  type: 'source-openligadb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { league: 'BL1', season: '2026' },
  streams: ['leagues', 'teams', 'matches', 'table'],
  first: { leagues: 2, teams: 2, matches: 2, table: 2 },
  second: { leagues: 2, teams: 2, matches: 2, table: 2 },
  after: async ({ warehouse }) => {
    const m = await warehouse("SELECT match_id::INTEGER AS match_id, team1_name, final_points_team1::INTEGER AS final_points_team1, final_points_team2::INTEGER AS final_points_team2, match_is_finished FROM raw.matches ORDER BY match_id");
    assert.deepEqual(m[0], { match_id: 72001, team1_name: 'FC Beispiel', final_points_team1: 2, final_points_team2: 1, match_is_finished: true });
    assert.deepEqual(m[1], { match_id: 72002, team1_name: 'SV Muster', final_points_team1: 1, final_points_team2: 1, match_is_finished: true });
    const t = await warehouse('SELECT points::INTEGER AS points FROM raw."table" WHERE team_info_id = 40');
    assert.equal(t[0].points, 6);
  },
});
