'use strict';
// Recorded Discord HTTP API (v10) for the tests, written by hand in the shape
// of the Discord developer documentation; NOT captured from Discord. Every
// name and id in it is made up.
//
// Authorization: Bot <token>. Lists are bare arrays; guilds and members page
// with ?limit and ?after (the last id seen). Errors are { message, code }; a
// 429 carries Retry-After and { retry_after }.

const ORIGIN = 'https://discord.com';
const TOKEN = 'MTA.recorded.token';

const createDiscordApi = () => {
  let calls = 0;
  const guilds = [{ id: '900000000000000001', name: 'Rosetta Fans', icon: null, owner: false, permissions: '1071698660929', features: ['COMMUNITY'], approximate_member_count: 1001, approximate_presence_count: 120 }, { id: '900000000000000002', name: 'Test Server', icon: 'abc', owner: true, permissions: '2251799813685247', features: [], approximate_member_count: 2, approximate_presence_count: 1 }];
  const channels = { '900000000000000001': [{ id: '910000000000000001', type: 4, guild_id: '900000000000000001', name: 'General', position: 0, parent_id: null, permission_overwrites: [] }, { id: '910000000000000002', type: 0, guild_id: '900000000000000001', name: 'chat', position: 1, parent_id: '910000000000000001', topic: 'Say hi', nsfw: false, last_message_id: '930000000000000009', rate_limit_per_user: 0 }], '900000000000000002': [{ id: '910000000000000003', type: 2, guild_id: '900000000000000002', name: 'Voice', position: 0, parent_id: null, bitrate: 64000, user_limit: 0 }] };
  const roles = { '900000000000000001': [{ id: '900000000000000001', name: '@everyone', color: 0, hoist: false, position: 0, permissions: '1071698660929', managed: false, mentionable: false }, { id: '920000000000000001', name: 'Mods', color: 3447003, hoist: true, position: 1, permissions: '8', managed: false, mentionable: true }], '900000000000000002': [] };
  const member = (k) => ({ user: { id: String(940000000000000000n + BigInt(k)), username: `user${k}`, global_name: `User ${k}`, avatar: null, bot: false }, nick: k === 1 ? 'Boss' : null, roles: k === 1 ? ['920000000000000001'] : [], joined_at: new Date(Date.UTC(2026, 0, 1) + k * 60000).toISOString(), premium_since: null, deaf: false, mute: false, pending: false, communication_disabled_until: null });
  const members = { '900000000000000001': Array.from({ length: 1001 }, (_, k) => member(k + 1)), '900000000000000002': [member(1), { ...member(2000), user: { ...member(2000).user, bot: true } }] };
  const events = { '900000000000000001': [{ id: '950000000000000001', guild_id: '900000000000000001', channel_id: null, creator_id: '940000000000000001', name: 'Launch party', description: 'Come along', scheduled_start_time: '2027-01-10T18:00:00+00:00', scheduled_end_time: '2027-01-10T20:00:00+00:00', privacy_level: 2, status: 1, entity_type: 3, entity_id: null, entity_metadata: { location: 'Online' }, user_count: 42 }], '900000000000000002': [] };
  const after = (list, req, key) => {
    const limit = Number(req.query.get('limit') || 1); const a = req.query.get('after');
    return list.filter((x) => !a || BigInt(key(x)) > BigInt(a)).slice(0, limit);
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bot ${TOKEN}`) return { status: 401, json: { message: '401: Unauthorized', code: 0 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'You are being rate limited.', retry_after: 0.5, global: false } };
    const p = req.path.replace('/api/v10', '');
    if (p === '/users/@me') return { json: { id: '960000000000000001', username: 'rosetta-bot', bot: true } };
    if (p === '/users/@me/guilds') return { json: after(guilds, req, (g) => g.id) };
    const m = /^\/guilds\/(\d+)\/(channels|roles|members|scheduled-events)$/.exec(p);
    if (m && m[2] === 'channels') return { json: channels[m[1]] };
    if (m && m[2] === 'roles') return { json: roles[m[1]] };
    if (m && m[2] === 'members') return { json: after(members[m[1]], req, (x) => x.user.id) };
    if (m && m[2] === 'scheduled-events' && req.query.get('with_user_count') === 'true') return { json: events[m[1]] };
    return { status: 404, json: { message: '404: Not Found', code: 0 } };
  };
  const advance = () => {
    members['900000000000000001'].push(member(1002));
    roles['900000000000000002'].push({ id: '920000000000000002', name: 'Testers', color: 0, hoist: false, position: 1, permissions: '0', managed: false, mentionable: false });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createDiscordApi, ORIGIN };
