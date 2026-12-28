'use strict';
// End to end against recorded TVmaze answers (tests/recorded/tvmazeApi.js,
// sample data written by hand in the shape of the TVmaze API documentation,
// not captured from the real service): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new schedule entry and a second, incremental sync. The schedule is built
// around today, so the day windows are the same whenever the test runs.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTvmazeApi, ORIGIN } = require('./recorded/tvmazeApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createTvmazeApi(today);

runRecordedApiSuite({
  name: 'TVmaze',
  type: 'source-tvmaze',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { show_ids: '82, 169', country: 'gb', start_date: new Date(today - 3 * 86400000).toISOString().slice(0, 10) },
  badConfig: { show_ids: '1' },
  badMessage: /TVmaze has no show 1/,
  streams: ['shows', 'seasons', 'episodes', 'cast', 'schedule'],
  first: { shows: 2, seasons: 6, episodes: 60, cast: 8, schedule: 9 },
  second: { shows: 2, seasons: 6, episodes: 60, cast: 8, schedule: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/schedule' && r.query.get('country') === 'GB'), 'sends the country in upper case');
    assert.equal(await n('SELECT count(*) AS n FROM raw.schedule'), 10);
    const [s] = await warehouse('SELECT network_name, imdb_id, tvdb_id, rating FROM raw.shows WHERE id = 169');
    assert.deepEqual({ ...s }, { network_name: 'Recorded Network', imdb_id: 'tt0169', tvdb_id: 1169n, rating: 8.9 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.episodes WHERE show_id = 82'), 30);
  },
});
