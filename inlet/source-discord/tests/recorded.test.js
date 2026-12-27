'use strict';
// End to end against recorded Discord answers (tests/recorded/discordApi.js,
// sample data written by hand in the shape of the Discord HTTP API, not
// captured from Discord): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new member
// and a new role, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDiscordApi, ORIGIN } = require('./recorded/discordApi');
const connector = require('../main');

const api = createDiscordApi();

runRecordedApiSuite({
  name: 'Discord',
  type: 'source-discord',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { bot_token: ` Bot ${api.token} ` },
  badConfig: { bot_token: 'wrong' },
  badMessage: /Discord refused the bot token \(401: Unauthorized\)/,
  streams: ['guilds', 'channels', 'roles', 'members', 'scheduled_events'],
  first: { guilds: 2, channels: 3, roles: 2, members: 1003, scheduled_events: 1 },
  second: { guilds: 2, channels: 3, roles: 3, members: 1004, scheduled_events: 1 },
  after: async ({ n, warehouse, requests }) => {
    const afters = requests.filter((r) => r.path === '/api/v10/guilds/900000000000000001/members').map((r) => r.query.get('after'));
    assert.equal(afters[0], null);
    assert.ok(afters.includes('940000000000001000'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.members'), 1004);
    assert.equal(await n("SELECT count(*) AS n FROM raw.members WHERE bot AND guild_id = '900000000000000002'"), 1);
    const [m] = await warehouse("SELECT nick, roles::VARCHAR AS r FROM raw.members WHERE user_id = '940000000000000001' AND guild_id = '900000000000000001'");
    assert.deepEqual({ ...m }, { nick: 'Boss', r: '["920000000000000001"]' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.scheduled_events WHERE location = 'Online' AND user_count = 42"), 1);
  },
});
