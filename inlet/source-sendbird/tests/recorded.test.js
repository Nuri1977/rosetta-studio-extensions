'use strict';
// End to end against recorded Sendbird answers (tests/recorded/sendbirdApi.js,
// sample data written by hand in the shape of Sendbird's Platform API
// documentation, not captured from a real application): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a new user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSendbirdApi, ORIGIN } = require('./recorded/sendbirdApi');
const connector = require('../main');

const api = createSendbirdApi();

runRecordedApiSuite({
  name: 'Sendbird',
  type: 'source-sendbird',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { application_id: ` ${api.appId.toUpperCase()} `, api_token: ` ${api.key} ` },
  badConfig: { application_id: api.appId, api_token: 'wrong' },
  badMessage: /Sendbird refused the API token \(Invalid value: "Api-Token"\.\)/,
  streams: ['users', 'group_channels', 'open_channels'],
  first: { users: 130, group_channels: 2, open_channels: 1 },
  // No incremental reads: every stream is read whole again, with the new user.
  second: { users: 131, group_channels: 2, open_channels: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/users' && r.query.get('token')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE NOT is_active"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE json_extract_string(metadata, '$.team') = 'blue'"), 65);
    const [g] = await warehouse("SELECT is_distinct AS d, member_count::INT AS m, last_message_id::BIGINT AS l, last_message_at IS NOT NULL AS a FROM raw.group_channels WHERE channel_url = 'sendbird_group_channel_1'");
    assert.deepEqual({ ...g }, { d: true, m: 3, l: 987654321n, a: true });
    const [o] = await warehouse("SELECT participant_count::INT AS p, json_extract_string(operators, '$[0].user_id') AS op FROM raw.open_channels");
    assert.deepEqual({ ...o }, { p: 12, op: 'user-1' });
  },
});
