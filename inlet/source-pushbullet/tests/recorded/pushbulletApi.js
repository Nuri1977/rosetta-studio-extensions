'use strict';
// Recorded Pushbullet answers for the tests, written by hand in the shape of
// Pushbullet's API documentation (docs.pushbullet.com); NOT captured from a
// real account. Every name in it is made up.
//
// The token goes in the Access-Token header. Lists are { <name>: [...],
// cursor } paged with cursor; times are seconds with a fraction; pushes take
// modified_after. Errors are { error: { code, type, message } }; one 429 on the way.

const ORIGIN = 'https://api.pushbullet.com';
const TOKEN = 'o.recordedpushbullettoken';
const T0 = Date.UTC(2026, 0, 1) / 1000;

const createPushbulletApi = () => {
  let calls = 0;
  const pushes = [];
  for (let k = 1; k <= 1240; k += 1) pushes.push({ iden: `ujpah${k}`, active: true, created: T0 - k * 600 - 0.25, modified: T0 - k * 600 + 0.5, type: k % 4 ? 'note' : 'link', dismissed: k % 3 === 0, direction: 'self', sender_iden: 'ujpah', sender_email: 'ana@mail.example', sender_email_normalized: 'ana@mail.example', sender_name: 'Ana', receiver_iden: 'ujpah', receiver_email: 'ana@mail.example', target_device_iden: k % 2 ? 'ujdev1' : undefined, source_device_iden: 'ujdev2', title: `Note ${k}`, body: 'Buy milk', url: k % 4 ? undefined : 'https://example.com' });
  pushes.sort((a, b) => b.modified - a.modified);
  const devices = [];
  for (let k = 1; k <= 6; k += 1) devices.push({ iden: `ujdev${k}`, active: true, created: T0 - k * 86400, modified: T0 - k * 3600, nickname: `Phone ${k}`, manufacturer: 'Acme', model: 'A1', app_version: 8623, type: 'android', kind: 'android', pushable: true, has_sms: k === 1, icon: 'phone' });
  const chats = [];
  for (let k = 1; k <= 14; k += 1) chats.push({ iden: `ujchat${k}`, active: true, created: T0 - k * 86400, modified: T0 - k * 3600, muted: k === 2, with: { type: 'user', name: `Friend ${k}`, email: `friend${k}@mail.example`, email_normalized: `friend${k}@mail.example`, iden: `ujfr${k}`, image_url: null } });
  const subs = [];
  for (let k = 1; k <= 3; k += 1) subs.push({ iden: `ujsub${k}`, active: true, created: T0 - k * 86400, modified: T0 - k * 3600, muted: false, channel: { iden: `ujch${k}`, tag: `news${k}`, name: `News ${k}`, description: 'Daily news', image_url: null } });
  const list = (key, rows, q, size) => {
    const off = Number(q.get('cursor') || 0);
    const per = Math.min(Number(q.get('limit') || size), 500);
    const out = { [key]: rows.slice(off, off + per) };
    if (off + per < rows.length) out.cursor = String(off + per);
    return { json: out };
  };
  const handler = (req) => {
    if (req.headers['access-token'] !== TOKEN) return { status: 401, json: { error: { code: 'invalid_access_token', type: 'invalid_request', message: 'Access token is missing or invalid.', cat: '(=^ェ^=)' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 'too_many_requests', type: 'invalid_request', message: 'You have been ratelimited.' } } };
    if (req.path === '/v2/users/me') return { json: { iden: 'ujpah', email: 'ana@mail.example', name: 'Ana', created: T0 - 1e7, modified: T0 } };
    if (req.path === '/v2/pushes') {
      const after = Number(req.query.get('modified_after') || 0);
      return list('pushes', pushes.filter((p) => p.modified > after), req.query, 500);
    }
    if (req.path === '/v2/devices') return list('devices', devices, req.query, 500);
    if (req.path === '/v2/chats') return list('chats', chats, req.query, 500);
    if (req.path === '/v2/subscriptions') return list('subscriptions', subs, req.query, 500);
    return { status: 404, json: { error: { code: 'not_found', type: 'invalid_request', message: 'Not found' } } };
  };
  const advance = () => {
    pushes[0].dismissed = true;
    pushes[0].modified = T0 + 100;
    pushes.unshift({ ...pushes[1], iden: 'ujpahnew', title: 'New note', created: T0 + 200, modified: T0 + 200.5 });
    devices[0].nickname = 'Renamed';
  };
  return { key: TOKEN, handler, advance };
};

module.exports = { createPushbulletApi, ORIGIN };
