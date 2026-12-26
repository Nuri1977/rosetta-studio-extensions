'use strict';
// End to end against recorded Simplecast answers (tests/recorded/simplecastApi.js,
// sample data written by hand in the shape of the Simplecast API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then a
// new episode and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSimplecastApi, ORIGIN } = require('./recorded/simplecastApi');
const connector = require('../main');

const api = createSimplecastApi();

runRecordedApiSuite({
  name: 'Simplecast',
  type: 'source-simplecast',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Simplecast refused the API token \(Unauthorized\)/,
  streams: ['podcasts', 'episodes'],
  first: { podcasts: 2, episodes: 216 },
  // Every stream is read whole again, with the new episode.
  second: { podcasts: 2, episodes: 217 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('0001/episodes') && r.query.get('offset') === '200'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.episodes WHERE podcast_id LIKE '%0001'"), 216);
    const [r] = await warehouse("SELECT title AS t, season_number::INTEGER AS s FROM raw.episodes WHERE id = 'ep-0150'");
    assert.deepEqual({ ...r }, { t: 'Episode 151', s: 2 });
  },
});
