'use strict';
// End to end against recorded When I Work answers
// (tests/recorded/wheniworkApi.js, sample data written by hand in the shape
// of When I Work's API documentation, not captured from a real account):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new time and shift and a renamed
// user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWhenIWorkApi, ORIGIN } = require('./recorded/wheniworkApi');
const connector = require('../main');

const api = createWhenIWorkApi();

runRecordedApiSuite({
  name: 'When I Work',
  type: 'source-when-i-work',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} `, start_date: '2026-01-01' },
  badConfig: { token: 'wrong' },
  badMessage: /When I Work refused the token \(Invalid token\)/,
  streams: ['shifts', 'times', 'requests', 'users', 'locations', 'positions', 'sites'],
  first: { shifts: 100, times: 40, requests: 1, users: 3, locations: 1, positions: 1, sites: 0 },
  second: { shifts: 101, times: 9, requests: 1, users: 3, locations: 1, positions: 1, sites: 0 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/2/shifts').length > 3, 'reads shifts in windows');
    const [s] = await warehouse("SELECT user_id AS u, strftime(start_time, '%Y-%m-%d %H:%M') AS s, is_open AS o FROM raw.shifts WHERE id = 10");
    assert.deepEqual({ ...s }, { u: 0n, s: '2026-01-11 09:00', o: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.times WHERE is_approved'), 21);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE last_name = 'Renamed'"), 1);
  },
});
