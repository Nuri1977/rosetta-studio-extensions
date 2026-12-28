'use strict';
// End to end against recorded Trakt answers (tests/recorded/traktApi.js,
// sample data written by hand in the shape of Trakt's API documentation, not
// captured from a real profile): check, discover, a first sync into DuckDB
// (with one rate limit answer on the way), then a new watch and a changed
// rating, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTraktApi, ORIGIN } = require('./recorded/traktApi');
const connector = require('../main');

const api = createTraktApi();
const config = { client_id: ` ${api.key} `, username: 'https://trakt.tv/users/Lake-Viewer' };

runRecordedApiSuite({
  name: 'Trakt',
  type: 'source-trakt',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config,
  badConfig: { ...config, client_id: 'wrong' },
  badMessage: /Trakt refused the Client ID/,
  streams: ['history', 'ratings', 'watchlist'],
  first: { history: 250, ratings: 3, watchlist: 2 },
  // History from the newest watch read: it and the new one.
  second: { history: 2, ratings: 3, watchlist: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/users/lake-viewer/history' && r.query.get('page') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.history'), 251);
    const [e] = await warehouse('SELECT type, show_title AS s, episode_number::INT AS e FROM raw.history WHERE id = 5000008');
    assert.deepEqual({ ...e }, { type: 'episode', s: 'Lake Stories', e: 2 });
    const [r] = await warehouse("SELECT rating::INT AS r, item_trakt_id::INT AS i FROM raw.ratings WHERE type = 'movie'");
    assert.deepEqual({ ...r }, { r: 10, i: 10001 });
  },
});
