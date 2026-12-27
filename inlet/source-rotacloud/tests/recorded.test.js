'use strict';
// End to end against recorded RotaCloud answers
// (tests/recorded/rotacloudApi.js, sample data written by hand in the shape
// of RotaCloud's API documentation, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new clock-in and a renamed user and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRotaCloudApi, ORIGIN } = require('./recorded/rotacloudApi');
const connector = require('../main');

const api = createRotaCloudApi();

runRecordedApiSuite({
  name: 'RotaCloud',
  type: 'source-rotacloud',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2026-01-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /RotaCloud refused the API key \(Invalid API key\)/,
  streams: ['shifts', 'attendance', 'leave', 'users', 'locations', 'roles'],
  first: { shifts: 150, attendance: 30, leave: 1, users: 3, locations: 1, roles: 1 },
  second: { shifts: 150, attendance: 9, leave: 1, users: 3, locations: 1, roles: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/shifts' && r.query.get('offset') === '0' && r.query.get('start')), 'reads windows');
    const [s] = await warehouse("SELECT \"user\" AS u, strftime(start, '%Y-%m-%d %H:%M') AS s, open AS o FROM raw.shifts WHERE id = 7");
    assert.deepEqual({ ...s }, { u: null, s: '2026-01-03 09:00', o: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.attendance WHERE approved'), 16);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE last_name = 'Renamed'"), 1);
  },
});
