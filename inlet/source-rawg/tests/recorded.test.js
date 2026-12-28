'use strict';
// End to end against recorded RAWG answers (tests/recorded/rawgApi.js, sample
// data written by hand in the shape of the RAWG API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a newly updated game and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRawgApi, ORIGIN } = require('./recorded/rawgApi');
const connector = require('../main');

const api = createRawgApi();

runRecordedApiSuite({
  name: 'RAWG',
  type: 'source-rawg',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2025-12-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /RAWG refused the API key \(The key parameter is not provided or not valid\)/,
  streams: ['games', 'genres', 'platforms', 'parent_platforms', 'stores'],
  first: { games: 130, genres: 19, platforms: 51, parent_platforms: 3, stores: 10 },
  second: { games: 14, genres: 19, platforms: 51, parent_platforms: 3, stores: 10 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/games' && r.query.get('page') === '4' && r.query.get('key') === api.key), 'follows next links with the key');
    assert.equal(await n('SELECT count(*) AS n FROM raw.games'), 131);
    const [g] = await warehouse('SELECT esrb_rating, metacritic, platforms FROM raw.games WHERE id = 3');
    assert.equal(g.esrb_rating, 'Mature');
    assert.equal(g.metacritic, null);
    assert.deepEqual(JSON.parse(g.platforms), ['PC', 'PlayStation 5']);
  },
});
