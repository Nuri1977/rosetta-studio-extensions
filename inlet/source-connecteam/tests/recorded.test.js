'use strict';
// End to end against recorded Connecteam answers
// (tests/recorded/connecteamApi.js, sample data written by hand in the shape
// of Connecteam's API documentation, not captured from a real account):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a renamed user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createConnecteamApi, ORIGIN } = require('./recorded/connecteamApi');
const connector = require('../main');

const api = createConnecteamApi();

runRecordedApiSuite({
  name: 'Connecteam',
  type: 'source-connecteam',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2026-01-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Connecteam refused the API key \(Invalid API key\)/,
  streams: ['users', 'schedulers', 'shifts', 'time_clocks', 'time_activities', 'jobs'],
  first: { users: 130, schedulers: 2, shifts: 40, time_clocks: 1, time_activities: 6, jobs: 1 },
  second: { users: 130, schedulers: 2, shifts: 40, time_clocks: 1, time_activities: 6, jobs: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/users/v1/users' && r.query.get('offset') === '100'), 'follows offset');
    const [t] = await warehouse("SELECT user_id AS u, time_clock_id AS c, strftime(start_time, '%Y-%m-%d %H:%M') AS s FROM raw.time_activities WHERE id = 't2-1'");
    assert.deepEqual({ ...t }, { u: 2n, c: 21n, s: '2026-01-02 08:00' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.shifts WHERE is_open_shift AND scheduler_id = 11'), 5);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE last_name = 'Renamed'"), 1);
  },
});
