'use strict';
// End to end against recorded Plivo answers (tests/recorded/plivoApi.js,
// sample data written by hand in the shape of Plivo's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new message and an incremental sync that reads only from the saved time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPlivoApi, ORIGIN } = require('./recorded/plivoApi');
const connector = require('../main');

const api = createPlivoApi();

runRecordedApiSuite({
  name: 'Plivo',
  type: 'source-plivo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { auth_id: ` ${api.id} `, auth_token: ` ${api.token} `, start_date: '2026-01-01' },
  badConfig: { auth_id: api.id, auth_token: 'wrong' },
  badMessage: /Plivo refused the Auth ID and Auth Token \(Authentication credentials invalid\)/,
  streams: ['messages', 'calls', 'numbers', 'applications'],
  first: { messages: 45, calls: 1, numbers: 1, applications: 1 },
  // Messages and calls from the saved time (an hour back): the last minute of
  // messages again and the new one; the call again; the rest whole.
  second: { messages: 2, calls: 1, numbers: 1, applications: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/Message/') && r.query.get('offset') === '40'));
    assert.ok(requests.some((r) => r.path.endsWith('/Message/') && r.query.get('message_time__gte') === '2026-01-01 00:00:00'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.messages'), 46);
    const [r] = await warehouse("SELECT bill_duration AS b, total_amount AS t FROM raw.calls");
    assert.deepEqual({ ...r }, { b: 61n, t: 0.0117 });
  },
});
