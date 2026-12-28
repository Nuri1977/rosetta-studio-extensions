'use strict';
// End to end against a recorded Steam Web API (tests/recorded/steamApi.js,
// sample data written by hand in the shape of the documented API, not
// captured from the real service): check, discover, a first sync into a
// DuckDB warehouse that pages through the app list after the last app id,
// then a changed app and a news item and a second sync that asks only for
// apps changed since the saved time. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSteamApi, ORIGIN, KEY } = require('./recorded/steamApi');
const connector = require('../main');

const api = createSteamApi();

runRecordedApiSuite({
  name: 'Steam Web API',
  type: 'source-steam',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { app_ids: '440, 570', api_key: KEY },
  streams: ['apps', 'news', 'player_counts', 'achievement_rates'],
  first: { apps: 3, news: 1, player_counts: 2, achievement_rates: 2 },
  second: { apps: 1, news: 2, player_counts: 2, achievement_rates: 2 },
  after: async ({ warehouse }) => {
    const [a] = await warehouse('SELECT name, last_modified::VARCHAR AS m FROM raw.apps WHERE app_id = 440');
    assert.deepEqual({ ...a }, { name: 'Example Fortress', m: '2026-12-26 00:00:00+00' });
    const n = await warehouse('SELECT title FROM raw.news ORDER BY date');
    assert.deepEqual(n.map((r) => r.title), ['Winter update', 'Hotfix']);
    const [p] = await warehouse("SELECT percent FROM raw.achievement_rates WHERE name = 'TF_PLAY_GAME'");
    assert.equal(p.percent, 78.4);
  },
});
