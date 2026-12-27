'use strict';
// End to end against recorded pretalx answers (tests/recorded/pretalxApi.js,
// sample data written by hand in the shape of the pretalx REST API, not
// captured from a real event): check, discover, a first sync of every stream
// into a DuckDB warehouse (three pages of submissions through the next link,
// with one 503 answer on the way), then a rejected submission, a new one and a
// speaker who arrived, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPretalxApi, ORIGIN } = require('./recorded/pretalxApi');
const connector = require('../main');

const api = createPretalxApi();

runRecordedApiSuite({
  name: 'pretalx',
  type: 'source-pretalx',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, api_token: ` ${api.token} `, event: ' democon/ ' },
  badConfig: { url: ORIGIN, api_token: 'wrong', event: 'democon' },
  badMessage: /pretalx refused the API token \(Invalid token\.\)/,
  streams: ['submissions', 'speakers', 'reviews', 'rooms', 'tags'],
  first: { submissions: 230, speakers: 40, reviews: 12, rooms: 2, tags: 1 },
  second: { submissions: 231, speakers: 40, reviews: 12, rooms: 2, tags: 1 },
  after: async ({ warehouse, n }) => {
    const [s] = await warehouse("SELECT state, title, duration::INTEGER AS duration FROM raw.submissions WHERE code = 'S0002X'");
    assert.deepEqual(s, { state: 'rejected', title: 'Talk 2', duration: 30 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.submissions WHERE state = 'accepted'"), 77);
    const rooms = await warehouse('SELECT name, description FROM raw.rooms ORDER BY id');
    assert.deepEqual(rooms, [{ name: 'Main hall', description: null }, { name: 'Werkstatt', description: 'Workshops' }]);
    assert.equal(await n('SELECT count(*) AS n FROM raw.speakers WHERE has_arrived'), 1);
  },
});
