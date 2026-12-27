'use strict';
// End to end against recorded Tanda answers (tests/recorded/tandaApi.js,
// sample data written by hand in the shape of Tanda's API documentation, not
// captured from a real organisation): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new shift and a renamed user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTandaApi, ORIGIN } = require('./recorded/tandaApi');
const connector = require('../main');

const api = createTandaApi();

runRecordedApiSuite({
  name: 'Tanda',
  type: 'source-tanda',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} `, start_date: '2026-01-01' },
  badConfig: { token: 'wrong' },
  badMessage: /Tanda refused the access token \(Invalid access token\)/,
  streams: ['shifts', 'schedules', 'leave', 'users', 'locations', 'teams'],
  first: { shifts: 60, schedules: 30, leave: 1, users: 3, locations: 1, teams: 1 },
  second: { shifts: 16, schedules: 30, leave: 1, users: 3, locations: 1, teams: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/shifts' && r.query.get('from') === '2026-01-01' && r.query.get('to') === '2026-01-28'), 'reads 28-day windows');
    const [s] = await warehouse("SELECT user_id AS u, strftime(start, '%Y-%m-%d %H:%M') AS s, json_array_length(breaks) AS b FROM raw.shifts WHERE id = 4");
    assert.deepEqual({ ...s }, { u: 2n, s: '2026-01-05 09:00', b: 1n });
    assert.equal(await n("SELECT count(*) AS n FROM raw.shifts WHERE status = 'PENDING'"), 15);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE name = 'Kim Renamed'"), 1);
  },
});
