'use strict';
// End to end against recorded Teamup answers (tests/recorded/teamupApi.js,
// sample data written by hand in the shape of Teamup's API documentation, not
// captured from a real calendar): check, discover, a first sync of both
// streams into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and a changed event and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTeamupApi, ORIGIN } = require('./recorded/teamupApi');
const connector = require('../main');

const api = createTeamupApi();

runRecordedApiSuite({
  name: 'Teamup',
  type: 'source-teamup',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, calendar_key: ` https://teamup.com/${api.cal} `, days_ahead: 365 },
  badConfig: { api_key: 'wrong', calendar_key: api.cal },
  badMessage: /Teamup refused the API key or calendar key \(Invalid API key\)/,
  streams: ['subcalendars', 'events'],
  // Events from one year back to one year ahead; the one from 800 days back is not read.
  first: { subcalendars: 3, events: 300 },
  second: { subcalendars: 3, events: 301 },
  after: async ({ n, warehouse, requests }) => {
    const windows = requests.filter((r) => r.path === `/${api.cal}/events`);
    assert.ok(windows.length >= 9, `reads in 90-day windows (${windows.length})`);
    const [e] = await warehouse("SELECT subcalendar_id AS s, location AS l, all_day AS a, tz FROM raw.events WHERE id = '1001'");
    assert.deepEqual({ ...e }, { s: 2n, l: 'Office', a: false, tz: 'Europe/Skopje' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.events WHERE title = 'Event 3, moved'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.subcalendars WHERE overlap'), 1);
  },
});
