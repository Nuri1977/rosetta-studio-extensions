'use strict';
// Recorded Synapse admin API for the tests, written by hand in the shape of
// Synapse's admin API documentation (element-hq.github.io/synapse, Admin API);
// NOT captured from a real homeserver. Every user and room in it is made up.
//
// Bearer access token of a server admin. Lists take from and limit; users,
// event reports and destinations answer next_token, rooms next_batch, and
// leave it out on the last page. Times are milliseconds.

const ORIGIN = 'https://matrix.example.com';
const TOKEN = 'syt_recorded_admin';

const createSynapseApi = () => {
  let calls = 0;
  const ms = (iso) => Date.parse(iso);
  const user = (name, admin = false, extra = {}) => ({ name, displayname: name.slice(1).split(':')[0], user_type: null, is_guest: false, admin, deactivated: false, erased: false, shadow_banned: false, locked: false, approved: true, avatar_url: null, creation_ts: ms('2026-01-01T00:00:00Z'), last_seen_ts: ms('2026-12-20T10:00:00Z'), ...extra });
  const users = [user('@admin:example.com', true), user('@ana:example.com'), user('@old:example.com', false, { deactivated: true, last_seen_ts: null })];
  const room = (room_id, name, members) => ({ room_id, name, canonical_alias: `#${name.toLowerCase()}:example.com`, topic: null, joined_members: members, joined_local_members: members, joined_local_devices: members, state_events: 12, version: '10', creator: '@admin:example.com', encryption: 'm.megolm.v1.aes-sha2', federatable: true, public: true, join_rules: 'public', guest_access: null, history_visibility: 'shared', room_type: null });
  const rooms = [room('!a:example.com', 'General', 3), room('!b:example.com', 'Random', 2)];
  const reports = [{ id: 1, received_ts: ms('2026-12-19T10:00:00Z'), room_id: '!b:example.com', name: 'Random', canonical_alias: '#random:example.com', event_id: '$ev1', user_id: '@ana:example.com', sender: '@spam:other.org', reason: 'Spam', score: -100 }];
  const destinations = [{ destination: 'other.org', retry_last_ts: ms('2026-12-20T09:00:00Z'), retry_interval: 600000, failure_ts: ms('2026-12-20T08:00:00Z'), last_successful_stream_ordering: 1200 }, { destination: 'matrix.org', retry_last_ts: 0, retry_interval: 0, failure_ts: null, last_successful_stream_ordering: 5000 }];
  const page = (req, key, next, all, max = 100) => {
    const limit = Math.min(Number(req.query.get('limit') || 100), max);
    const from = Number(req.query.get('from') || 0);
    const more = from + limit < all.length;
    return { json: { [key]: all.slice(from, from + limit), total: all.length, ...(more ? { [next]: next === 'next_batch' ? from + limit : String(from + limit) } : {}) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errcode: 'M_UNKNOWN_TOKEN', error: 'Invalid access token passed.' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { errcode: 'M_LIMIT_EXCEEDED', error: 'Too Many Requests', retry_after_ms: 500 } };
    switch (req.path) {
      case '/_synapse/admin/v2/users': return req.query.get('deactivated') === 'true' ? page(req, 'users', 'next_token', users, 2) : page(req, 'users', 'next_token', users.filter((u) => !u.deactivated), 2);
      case '/_synapse/admin/v1/rooms': return page(req, 'rooms', 'next_batch', rooms, 1);
      case '/_synapse/admin/v1/event_reports': return page(req, 'event_reports', 'next_token', reports);
      case '/_synapse/admin/v1/federation/destinations': return page(req, 'destinations', 'next_token', destinations);
      default: return { status: 404, json: { errcode: 'M_UNRECOGNIZED', error: 'Unrecognized request' } };
    }
  };
  const advance = () => { users.push(user('@bo:example.com')); rooms[1].joined_members = 3; reports.push({ ...reports[0], id: 2, event_id: '$ev2', reason: 'Abuse', score: -50 }); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createSynapseApi, ORIGIN };
