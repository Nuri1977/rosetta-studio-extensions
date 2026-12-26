'use strict';
// End to end against recorded JustCall answers (tests/recorded/justCallApi.js,
// sample data written by hand in the shape of JustCall's API v2.1 reference,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new call and a second sync that asks only for recent calls.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createJustCallApi, ORIGIN } = require('./recorded/justCallApi');
const connector = require('../main');

const api = createJustCallApi();

runRecordedApiSuite({
  name: 'JustCall',
  type: 'source-justcall',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, api_secret: api.secret },
  badConfig: { api_key: 'wrong', api_secret: 'wrong' },
  badMessage: /JustCall refused the API key \(Invalid API key or secret\)/,
  streams: ['calls', 'users', 'phone_numbers'],
  first: { calls: 230, users: 2, phone_numbers: 1 },
  // Calls from the saved cursor on: the last one seen again, and the new one.
  second: { calls: 2, users: 2, phone_numbers: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2.1/calls' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/v2.1/calls' && r.query.get('from_datetime') === '2026-01-05'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.calls WHERE call_type = 'missed'"), 33);
    const [r] = await warehouse("SELECT strftime(call_at AT TIME ZONE 'UTC', '%Y-%m-%d %H:%M') AS t, duration_seconds AS d FROM raw.calls WHERE id = 90061");
    assert.deepEqual({ ...r }, { t: '2026-01-05 09:01', d: 121n });
  },
});
