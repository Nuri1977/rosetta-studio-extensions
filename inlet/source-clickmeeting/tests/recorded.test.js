'use strict';
// End to end against recorded ClickMeeting answers (tests/recorded/clickMeetingApi.js,
// sample data written by hand in the shape of ClickMeeting's API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new session and a renamed room, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createClickMeetingApi, ORIGIN } = require('./recorded/clickMeetingApi');
const connector = require('../main');

const api = createClickMeetingApi();

runRecordedApiSuite({
  name: 'ClickMeeting',
  type: 'source-clickmeeting',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /ClickMeeting refused the API key \(Invalid API key\)/,
  streams: ['conferences', 'sessions', 'attendees'],
  first: { conferences: 266, sessions: 15, attendees: 45 },
  second: { conferences: 266, sessions: 16, attendees: 48 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/conferences/inactive' && r.query.get('page') === '2'), 'pages inactive rooms');
    const [c] = await warehouse('SELECT name, status, registration_enabled, lobby_enabled FROM raw.conferences WHERE id = 1001');
    assert.deepEqual({ ...c }, { name: 'Webinar 1 (renamed)', status: 'active', registration_enabled: true, lobby_enabled: true });
    const [s] = await warehouse('SELECT room_id, total_visitors FROM raw.sessions WHERE id = 99999');
    assert.deepEqual({ ...s }, { room_id: 1001n, total_visitors: 41n });
    assert.equal(await n("SELECT count(*) AS n FROM raw.attendees WHERE role = 'host'"), 16);
  },
});
