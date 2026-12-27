'use strict';
// End to end against recorded Zulip answers (tests/recorded/zulipApi.js,
// sample data written by hand in the shape of Zulip's API documentation, not
// captured from a real organization): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new message and a renamed user, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createZulipApi, ORIGIN } = require('./recorded/zulipApi');
const connector = require('../main');

const api = createZulipApi();

runRecordedApiSuite({
  name: 'Zulip',
  type: 'source-zulip',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/v1 `, email: ` ${api.email} `, api_key: ` ${api.key} ` },
  badConfig: { base_url: ORIGIN, email: api.email, api_key: 'wrong' },
  badMessage: /Zulip refused the API key \(Invalid API key\)/,
  streams: ['users', 'channels', 'user_groups', 'messages'],
  first: { users: 3, channels: 2, user_groups: 1, messages: 2301 },
  // Messages only after the saved id; the rest are full refreshes.
  second: { users: 3, channels: 2, user_groups: 1, messages: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/messages' && r.query.get('anchor') === String(1000 + 999 * 3)));
    const [m] = await warehouse('SELECT channel, topic, stream_id::INTEGER AS stream_id FROM raw.messages WHERE id = 1003');
    assert.deepEqual(m, { channel: 'design', topic: 'weekly', stream_id: 2 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.messages WHERE content = 'new one'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE full_name = 'User 1 renamed'"), 1);
  },
});
