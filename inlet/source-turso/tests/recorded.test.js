'use strict';
// End to end against recorded Turso answers (tests/recorded/tursoApi.js, sample
// data written by hand in the shape of Turso's API documentation, not captured
// from a real account): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new
// database, member and log entry, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTursoApi, ORIGIN } = require('./recorded/tursoApi');
const connector = require('../main');

const api = createTursoApi();

runRecordedApiSuite({
  name: 'Turso',
  type: 'source-turso',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} `, organization: 'acme' },
  badConfig: { api_token: 'wrong', organization: 'acme' },
  badMessage: /Turso refused the API token \(token is invalid\)/,
  streams: ['databases', 'groups', 'members', 'invites', 'audit_logs'],
  first: { databases: 3, groups: 2, members: 2, invites: 1, audit_logs: 101 },
  // No changed-since filter, so every stream is read whole again.
  second: { databases: 4, groups: 2, members: 3, invites: 1, audit_logs: 102 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/organizations/acme/audit-logs' && r.query.get('page') === '2'));
    const [d] = await warehouse("SELECT name, hostname, primary_region, block_writes FROM raw.databases WHERE db_id LIKE '00000002%'");
    assert.deepEqual(d, { name: 'db-2', hostname: 'db-2-acme.turso.io', primary_region: 'ams', block_writes: true });
    const [i] = await warehouse('SELECT email, accepted FROM raw.invites');
    assert.deepEqual(i, { email: 'new@example.com', accepted: false });
  },
});
