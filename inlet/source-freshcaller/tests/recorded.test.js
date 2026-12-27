'use strict';
// End to end against recorded Freshcaller answers
// (tests/recorded/freshcallerApi.js, sample data written by hand in the shape
// of Freshcaller's API documentation, not captured from a real account):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new call and a renamed user, and a
// second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFreshcallerApi, ORIGIN } = require('./recorded/freshcallerApi');
const connector = require('../main');

const api = createFreshcallerApi();

runRecordedApiSuite({
  name: 'Freshcaller',
  type: 'source-freshcaller',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { domain: ' https://acme.freshcaller.com/ ', api_key: ` ${api.key} `, start_date: '2026-09-01' },
  badConfig: { domain: 'acme', api_key: 'wrong' },
  badMessage: /Freshcaller refused the API key \(Invalid API key\)/,
  streams: ['users', 'teams', 'calls'],
  first: { users: 12, teams: 2, calls: 230 },
  second: { users: 12, teams: 2, calls: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/calls' && r.query.get('page') === '3'), 'pages with page');
    const [u] = await warehouse('SELECT name, role FROM raw.users WHERE id = 2');
    assert.deepEqual({ ...u }, { name: 'Renamed', role: 'Agent' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.calls'), 231);
    assert.equal(await n("SELECT count(*) AS n FROM raw.calls WHERE recording IS NOT NULL AND call_notes = 'Called back'"), 16);
  },
});
