'use strict';
// End to end against recorded intervals.icu answers (tests/recorded/intervalsApi.js,
// sample data written by hand in the shape of the intervals.icu API
// documentation, not captured from a real athlete): check, discover, a first
// sync into DuckDB in 90-day windows (with one rate limit answer on the way),
// then a new activity and a changed wellness day, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createIntervalsApi, ORIGIN } = require('./recorded/intervalsApi');
const connector = require('../main');

const DAY = 86400000;
const api = createIntervalsApi();
const config = { api_key: ` ${api.key} `, start_date: api.day(Date.now() - 210 * DAY) };

runRecordedApiSuite({
  name: 'intervals.icu',
  type: 'source-intervals-icu',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config,
  badConfig: { ...config, api_key: 'wrong' },
  badMessage: /intervals\.icu refused the API key \(Unauthorized\)/,
  streams: ['activities', 'wellness', 'events'],
  first: { activities: 190, wellness: 200, events: 2 },
  // Activities from the newest one read (it and the new one); wellness from a week before the newest day.
  second: { activities: 2, wellness: 8, events: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/api/v1/athlete/0/activities').length >= 3);
    assert.equal(await n('SELECT count(*) AS n FROM raw.activities'), 191);
    assert.equal(await n('SELECT count(*) AS n FROM raw.wellness'), 200);
    const [a] = await warehouse("SELECT type, moving_time::INT AS m, commute FROM raw.activities WHERE id = 'i1002'");
    assert.deepEqual({ ...a }, { type: 'Ride', m: 3600, commute: true });
    const [w] = await warehouse('SELECT weight FROM raw.wellness ORDER BY date DESC LIMIT 1 OFFSET 2');
    assert.equal(w.weight, 69.9);
  },
});
