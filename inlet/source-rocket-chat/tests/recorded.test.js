'use strict';
// End to end against recorded Rocket.Chat answers (tests/recorded/rocketChatApi.js,
// sample data written by hand in the shape of the Rocket.Chat developer
// documentation, not captured from a real workspace): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then new messages and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRocketChatApi, ORIGIN, UID, TOKEN } = require('./recorded/rocketChatApi');
const connector = require('../main');

const api = createRocketChatApi();

runRecordedApiSuite({
  name: 'Rocket.Chat',
  type: 'source-rocket-chat',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: `${ORIGIN}/api/v1/`, user_id: ` ${UID} `, auth_token: TOKEN },
  badConfig: { base_url: ORIGIN, user_id: UID, auth_token: 'wrong' },
  badMessage: /Rocket\.Chat refused the user ID or token \(You must be logged in to do this\.\)/,
  streams: ['channels', 'messages', 'users'],
  first: { channels: 3, messages: 131, users: 2 },
  // Messages after the newest one read: the two new ones.
  second: { channels: 3, messages: 2, users: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/channels.history' && r.query.get('offset') === '100'));
    assert.ok(!requests.some((r) => r.query.get('roomId') === 'ROOM3'), 'a channel with no messages is skipped');
    assert.equal(await n('SELECT count(*) AS n FROM raw.messages'), 133);
    const [m] = await warehouse("SELECT channel_name AS c, thread_id AS t, username AS u FROM raw.messages WHERE id = 'GENERAL-m5'");
    assert.deepEqual({ ...m }, { c: 'general', t: 'GENERAL-m1', u: 'admin' });
    const [u] = await warehouse("SELECT email AS e, json_extract_string(roles, '$[0]') AS r FROM raw.users WHERE id = 'aobEdbYhXfu5hkeqG'");
    assert.deepEqual({ ...u }, { e: 'admin@acme.example', r: 'admin' });
  },
});
