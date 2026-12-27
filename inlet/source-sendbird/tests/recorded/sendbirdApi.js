'use strict';
// Recorded Sendbird Platform API for the tests, written by hand in the shape
// of Sendbird's Chat Platform API documentation (v3); NOT captured from a real
// application. Every name in it is made up.
//
// Api-Token header on https://api-<application id>.sendbird.com/v3. Lists
// answer { users | channels, next } and take limit (100 at most) and token.
// Errors are { error: true, message, code }; one 429 on the way.

const APP_ID = '2d7b4e10-5c3a-4f8e-9b21-a1c3e5f70911';
const ORIGIN = `https://api-${APP_ID}.sendbird.com`;
const KEY = 'recordedsendbirdtoken';
const DAY = 86400000;

const createSendbirdApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const sec = (t) => Math.floor(t / 1000);
  const users = [];
  const addUser = (k) => users.push({ user_id: `user-${k}`, nickname: `Nick ${k}`, profile_url: '', require_auth_for_profile_image: false, is_active: k !== 2, is_online: false, has_ever_logged_in: true, locale: 'en', last_seen_at: T0 + k * DAY, created_at: sec(T0 + k * DAY), metadata: { team: k % 2 ? 'red' : 'blue' }, preferred_languages: [], discovery_keys: [], access_token: '' });
  for (let k = 1; k <= 130; k += 1) addUser(k);
  const group = [1, 2].map((k) => ({ channel_url: `sendbird_group_channel_${k}`, name: `Group ${k}`, custom_type: 'support', cover_url: '', data: '', is_distinct: k === 1, is_public: false, is_super: false, is_broadcast: false, is_ephemeral: false, is_discoverable: false, freeze: k === 2, member_count: 2 + k, joined_member_count: 2, max_length_message: 5000, unread_message_count: 0, last_message: k === 1 ? { message_id: 987654321, type: 'MESG', message: 'Hi', created_at: T0 + 9 * DAY } : null, created_at: sec(T0 + k * DAY) }));
  const open = [{ channel_url: 'sendbird_open_channel_1', name: 'Lobby', custom_type: '', cover_url: '', data: '', is_dynamic_partitioned: false, is_ephemeral: false, freeze: false, participant_count: 12, max_length_message: 5000, operators: [{ user_id: 'user-1', nickname: 'Nick 1' }], created_at: sec(T0) }];
  const page = (key, rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 10), 100);
    const start = Number(q.get('token') ? Buffer.from(q.get('token'), 'base64').toString() : 0);
    const next = start + limit < rows.length ? Buffer.from(String(start + limit)).toString('base64') : '';
    return { json: { [key]: rows.slice(start, start + limit), next } };
  };
  const handler = (req) => {
    if (req.headers['api-token'] !== KEY) return { status: 400, json: { error: true, message: 'Invalid value: "Api-Token".', code: 400401 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: true, message: 'Too many requests.', code: 500910 } };
    if (req.path === '/v3/users') return page('users', users, req.query);
    if (req.path === '/v3/group_channels') {
      if (req.query.get('show_empty') !== 'true') return { json: { channels: group.filter((c) => c.last_message), next: '' } };
      return page('channels', group, req.query);
    }
    if (req.path === '/v3/open_channels') return page('channels', open, req.query);
    return { status: 400, json: { error: true, message: '"Request URL" not found.', code: 400201 } };
  };
  return { key: KEY, appId: APP_ID, handler, advance: () => addUser(131) };
};

module.exports = { createSendbirdApi, ORIGIN };
