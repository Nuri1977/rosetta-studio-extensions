'use strict';
// Recorded Rocket.Chat REST API for the tests, written by hand in the shape
// of the Rocket.Chat developer documentation (developer.rocket.chat); NOT
// captured from a real workspace. Every name in it is made up.
//
// X-User-Id and X-Auth-Token headers on <server>/api/v1. Lists take offset
// and count and answer { <name>: [...], count, offset, total, success }.
// /channels.history takes roomId, oldest, offset and count and answers
// { messages, success }, newest first. Errors are { success: false, error }
// or { status: 'error', message }; one 429.

const ORIGIN = 'https://chat.example.com';
const UID = 'aobEdbYhXfu5hkeqG';
const TOKEN = 'rocket_recorded_token';
const MIN = 60000;

const createRocketChatApi = () => {
  let calls = 0;
  const channels = [['GENERAL', 'general', 130], ['ROOM2', 'random', 1], ['ROOM3', 'empty', 0]].map(([id, name, msgs]) => ({ _id: id, name, fname: name, t: 'c', topic: '', description: '', msgs, usersCount: 3, u: { _id: UID, username: 'admin' }, ro: false, default: id === 'GENERAL', sysMes: true, teamId: null, lm: '2026-06-01T12:00:00.000Z', ts: '2026-01-01T10:00:00.000Z', _updatedAt: '2026-06-01T12:00:00.000Z' }));
  const messages = { GENERAL: [], ROOM2: [], ROOM3: [] };
  const base = Date.parse('2026-06-01T00:00:00Z');
  const addMsg = (rid, k, t) => messages[rid].push({ _id: `${rid}-m${k}`, rid, msg: `Hello ${k}`, ts: new Date(t).toISOString(), u: { _id: UID, username: 'admin', name: 'Admin' }, _updatedAt: new Date(t).toISOString(), tmid: k === 5 ? `${rid}-m1` : undefined, tcount: k === 1 ? 1 : undefined, reactions: k === 2 ? { ':+1:': { usernames: ['ana'] } } : undefined, attachments: [], urls: [], mentions: [], channels: [] });
  for (let k = 0; k < 130; k += 1) addMsg('GENERAL', k, base + k * MIN);
  addMsg('ROOM2', 0, base);
  const users = [{ _id: UID, username: 'admin', name: 'Admin', emails: [{ address: 'admin@acme.example', verified: true }], status: 'online', active: true, type: 'user', roles: ['admin', 'user'], utcOffset: 1, createdAt: '2026-01-01T10:00:00.000Z', lastLogin: '2026-12-01T10:00:00.000Z' }, { _id: 'rocket.cat', username: 'rocket.cat', name: 'Rocket.Cat', status: 'online', active: true, type: 'bot', roles: ['bot'], createdAt: '2026-01-01T10:00:00.000Z' }];
  const page = (req, key, all) => {
    const offset = Number(req.query.get('offset') || 0);
    const count = Number(req.query.get('count') || 50);
    const rows = all.slice(offset, offset + count);
    return { json: { [key]: rows, count: rows.length, offset, total: all.length, success: true } };
  };
  const handler = (req) => {
    if (req.headers['x-auth-token'] !== TOKEN || req.headers['x-user-id'] !== UID) return { status: 401, json: { status: 'error', message: 'You must be logged in to do this.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { success: false, error: 'Error, too many requests. Please slow down. You must wait 1 seconds before trying this endpoint again. [error-too-many-requests]' } };
    if (req.path === '/api/v1/me') return { json: { ...users[0], success: true } };
    if (req.path === '/api/v1/channels.list') return page(req, 'channels', channels);
    if (req.path === '/api/v1/users.list') return page(req, 'users', users);
    if (req.path === '/api/v1/channels.history') {
      const list = messages[req.query.get('roomId')];
      if (!list) return { status: 400, json: { success: false, error: 'The required "roomId" or "roomName" param provided does not match any channel [error-room-not-found]' } };
      const oldest = Date.parse(req.query.get('oldest') || '1970-01-01');
      const rows = list.filter((m) => Date.parse(m.ts) > oldest).reverse();
      const { json } = page(req, 'messages', rows);
      return { json: { messages: json.messages, success: true } };
    }
    return { status: 404, json: { success: false, error: 'Not found' } };
  };
  // Two new messages in #random.
  return { handler, advance: () => { addMsg('ROOM2', 1, Date.parse('2026-12-20T10:00:00Z')); addMsg('ROOM2', 2, Date.parse('2026-12-20T10:01:00Z')); } };
};

module.exports = { createRocketChatApi, ORIGIN, UID, TOKEN };
