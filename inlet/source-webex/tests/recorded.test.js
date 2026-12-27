'use strict';
// End to end against recorded Webex answers (tests/recorded/webexApi.js, sample
// data written by hand in the shape of the Webex REST API, not captured from
// Webex): check, discover, a first sync of every stream into a DuckDB warehouse
// (with one rate limit answer on the way, and pages through Link headers), then
// a new meeting and recording, and an incremental sync that reads only from the
// last meeting and recording read.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWebexApi, ORIGIN } = require('./recorded/webexApi');
const connector = require('../main');

const api = createWebexApi();

runRecordedApiSuite({
  name: 'Webex',
  type: 'source-webex',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` Bearer ${api.token} ` },
  badConfig: { access_token: 'wrong' },
  badMessage: /Webex refused the access token \(The request requires a valid access token/,
  streams: ['rooms', 'teams', 'memberships', 'meetings', 'recordings'],
  first: { rooms: 3, teams: 1, memberships: 8, meetings: 75, recordings: 7 },
  // The last meeting and recording read again (at the cursor) and the new ones.
  second: { rooms: 3, teams: 1, memberships: 8, meetings: 2, recordings: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/rooms' && r.query.get('cursor') === '2'));
    const windows = requests.filter((r) => r.path === '/v1/meetings' && !r.query.get('cursor')).map((r) => r.query.get('from'));
    assert.ok(windows.length >= 4);
    assert.equal(await n('SELECT count(*) AS n FROM raw.meetings'), 76);
    assert.equal(await n("SELECT count(*) AS n FROM raw.meetings WHERE title = 'Retro'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.recordings WHERE size_bytes = 104857600'), 8);
    assert.equal(await n("SELECT count(*) AS n FROM raw.memberships WHERE room_id = 'room-2'"), 5);
    const cols = (await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'meetings'")).map((x) => x.c);
    assert.ok(!cols.includes('password'));
  },
});
