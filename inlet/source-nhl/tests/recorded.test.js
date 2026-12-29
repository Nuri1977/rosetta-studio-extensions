'use strict';
// End to end against a recorded NHL web API (tests/recorded/nhlApi.js, sample
// data written by hand in the shape of the API, not captured from the real
// service): check, discover, a first sync into a DuckDB warehouse, then a new
// day of scores and a second sync that asks only from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNhlApi, ORIGIN } = require('./recorded/nhlApi');
const connector = require('../main');

const api = createNhlApi();

runRecordedApiSuite({
  name: 'NHL',
  type: 'source-nhl',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: '2026-12-15', teams: 'tor' },
  streams: ['standings', 'schedule', 'scores', 'rosters'],
  first: { standings: 2, schedule: 1, scores: 3, rosters: 3 },
  second: { standings: 2, schedule: 1, scores: 3, rosters: 3 },
  after: async ({ warehouse }) => {
    const s = await warehouse("SELECT game_date::VARCHAR AS d, home_team, home_score, away_team, away_score FROM raw.scores ORDER BY d, id");
    assert.equal(s.length, 4);
    assert.deepEqual(s.at(-1), { d: '2026-12-22', home_team: 'OTT', home_score: 2n, away_team: 'TOR', away_score: 2n });
    const r = await warehouse("SELECT \"group\", last_name FROM raw.rosters ORDER BY id");
    assert.deepEqual(r.map((x) => x.group).sort(), ['defensemen', 'forwards', 'goalies']);
    const st = await warehouse("SELECT team, points FROM raw.standings ORDER BY points DESC");
    assert.deepEqual(st[0], { team: 'TOR', points: 48n });
  },
});
