'use strict';
// End to end against recorded Request Tracker answers
// (tests/recorded/requestTrackerApi.js, sample data written by hand in the
// shape of RT's REST 2.0 documentation, not captured from a real server):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one busy answer on the way), then a resolved and a new ticket and a second
// sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRequestTrackerApi, ORIGIN } = require('./recorded/requestTrackerApi');
const connector = require('../main');

const api = createRequestTrackerApi();

runRecordedApiSuite({
  name: 'Request Tracker',
  type: 'source-request-tracker',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/REST/2.0/`, token: ` ${api.token} `, ticket_query: " Queue = 'General' " },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Request Tracker refused the auth token/,
  streams: ['tickets', 'queues', 'users', 'groups', 'custom_fields'],
  first: { tickets: 3, queues: 2, users: 1, groups: 1, custom_fields: 1 },
  // Tickets from a day before the last update seen (Dec 19 → Dec 18 on).
  second: { tickets: 3, queues: 2, users: 1, groups: 1, custom_fields: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT t.id::INTEGER AS id, t.status, q.name AS queue, t.requestors, t.due, t.resolved IS NOT NULL AS done FROM raw.tickets t JOIN raw.queues q ON q.id = t.queue_id ORDER BY t.id');
    assert.deepEqual(rows.map((r) => [r.id, r.status, r.queue, r.done]), [[1, 'open', 'General', false], [2, 'resolved', 'General', true], [3, 'resolved', 'General', true], [5, 'new', 'General', false]]);
    assert.equal(rows[0].due, null);
    assert.match(String(rows[0].requestors), /customer@example\.org/);
  },
});
