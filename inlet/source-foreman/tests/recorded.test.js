'use strict';
// End to end against recorded Foreman answers (tests/recorded/foremanApi.js,
// sample data written by hand in the shape of Foreman's API v2 documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a new
// host and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createForemanApi, ORIGIN } = require('./recorded/foremanApi');
const connector = require('../main');

const api = createForemanApi();

runRecordedApiSuite({
  name: 'Foreman',
  type: 'source-foreman',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, username: ` ${api.user} `, password: api.token },
  badConfig: { url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /Foreman refused the user name or password/,
  streams: ['hosts', 'hostgroups', 'subnets', 'domains', 'operatingsystems', 'users'],
  first: { hosts: 3, hostgroups: 3, subnets: 1, domains: 1, operatingsystems: 1, users: 1 },
  second: { hosts: 4, hostgroups: 3, subnets: 1, domains: 1, operatingsystems: 1, users: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT name, hostgroup_title, last_report::VARCHAR AS r FROM raw.hosts ORDER BY id');
    assert.deepEqual(rows.map((r) => r.name), ['web1.example.com', 'web2.example.com', 'db1.example.com', 'db2.example.com']);
    assert.match(rows[0].r, /^2026-12-26 08:00:00/);
    const [s] = await warehouse("SELECT cidr::INTEGER AS cidr, \"from\" AS first FROM raw.subnets WHERE name = 'lab'");
    assert.deepEqual(s, { cidr: 24, first: '192.0.2.10' });
  },
});
