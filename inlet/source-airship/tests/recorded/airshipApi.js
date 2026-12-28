'use strict';
// Recorded Airship answers for the tests, written by hand in the shape of
// Airship's API reference (docs.airship.com/api/ua); NOT captured from a real
// project. Every name in it is made up.
//
// The app key and master secret go as Basic auth, with the version 3 accept
// header. Lists are { ok, <name>: [...], next_page } with an absolute
// next_page link. Errors are { ok: false, error, error_code }; one 429 on the way.

const ORIGIN = 'https://go.airship.eu';
const KEY = 'recordedAppKey123';
const SECRET = 'recordedMasterSecret';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().slice(0, 19);

const createAirshipApi = () => {
  let calls = 0;
  const channels = [];
  for (let k = 1; k <= 2400; k += 1) channels.push({ channel_id: `9c36e8c7-5a73-47c0-9716-${String(k).padStart(12, '0')}`, device_type: k % 3 ? 'ios' : 'android', installed: true, opt_in: k % 4 !== 0, background: true, push_address: `addr${k}`, created: iso(T0 - k * H), last_registration: iso(T0 - k * 600000), named_user_id: k % 2 ? `user-${k}` : null, alias: null, tags: ['news'], tag_groups: { timezone: ['Europe/Skopje'] } });
  const named = [];
  for (let k = 1; k <= 130; k += 1) named.push({ named_user_id: `user-${k}`, tags: { crm: ['gold'] }, attributes: { city: 'Skopje' }, channels: [{ channel_id: channels[k - 1].channel_id, device_type: 'ios' }] });
  const segments = [];
  for (let k = 1; k <= 11; k += 1) segments.push({ id: `seg-${k}`, display_name: `Segment ${k}`, creation_date: T0 - k * H * 24, modification_date: T0 - k * H });
  const lists = [];
  for (let k = 1; k <= 5; k += 1) lists.push({ name: `list_${k}`, description: `List ${k}`, extra: { owner: 'crm' }, created: iso(T0 - k * H * 48), last_updated: iso(T0 - k * H), channel_count: k * 100, status: 'ready' });
  const list = (key, rows, req, size) => {
    const start = Number(req.query.get('start') || 0);
    const per = Math.min(Number(req.query.get('limit') || size), 1000);
    const out = { ok: true, [key]: rows.slice(start, start + per) };
    if (start + per < rows.length) out.next_page = `${ORIGIN}${req.path}?limit=${per}&start=${start + per}`;
    return { json: out };
  };
  const handler = (req) => {
    const want = `Basic ${Buffer.from(`${KEY}:${SECRET}`).toString('base64')}`;
    if (req.headers.authorization !== want) return { status: 401, json: { ok: false, error: 'Unauthorized', error_code: 40101 } };
    if (!String(req.headers.accept || '').includes('version=3')) return { status: 406, json: { ok: false, error: 'Unsupported API version', error_code: 40601 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { ok: false, error: 'Too many requests', error_code: 42900 } };
    if (req.path === '/api/channels') return list('channels', channels, req, 1000);
    if (req.path === '/api/named_users') return list('named_users', named, req, 100);
    if (req.path === '/api/segments') return list('segments', segments, req, 1000);
    if (req.path === '/api/lists') return list('lists', lists, req, 1000);
    return { status: 404, json: { ok: false, error: 'Not found', error_code: 40400 } };
  };
  const advance = () => {
    channels.push({ ...channels[0], channel_id: 'new-channel', created: iso(T0 + H) });
    channels[0].opt_in = false;
    lists[0].channel_count = 1;
  };
  return { key: KEY, secret: SECRET, handler, advance };
};

module.exports = { createAirshipApi, ORIGIN };
