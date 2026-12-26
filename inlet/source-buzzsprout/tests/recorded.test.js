'use strict';
// End to end against recorded Buzzsprout answers (tests/recorded/buzzsproutApi.js,
// sample data written by hand in the shape of Buzzsprout's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new episode and new plays and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBuzzsproutApi, ORIGIN } = require('./recorded/buzzsproutApi');
const connector = require('../main');

const api = createBuzzsproutApi();

runRecordedApiSuite({
  name: 'Buzzsprout',
  type: 'source-buzzsprout',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Buzzsprout refused the API token \(Access denied\)/,
  streams: ['podcasts', 'episodes'],
  first: { podcasts: 2, episodes: 60 },
  // Lists come whole, so every stream is read whole again.
  second: { podcasts: 2, episodes: 61 },
  after: async ({ n, warehouse }) => {
    const [e] = await warehouse('SELECT podcast_id AS p, total_plays AS t, season_number AS s FROM raw.episodes WHERE id = 90101');
    assert.deepEqual({ p: Number(e.p), t: Number(e.t), s: Number(e.s) }, { p: 901, t: 104, s: 1 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.episodes WHERE podcast_id = 902'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.episodes WHERE published_at IS NOT NULL'), 61);
  },
});
