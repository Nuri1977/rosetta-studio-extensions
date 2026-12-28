'use strict';
// Recorded Ably answers for the tests, written by hand in the shape of Ably's
// REST API documentation (ably.com/docs/api/rest-api); NOT captured from a
// real app. Every name in it is made up.
//
// The API key appId.keyId:secret goes as Basic auth. Stats (protocol version 2)
// and channels are plain arrays paged with a relative rel="next" Link header;
// stats take unit, start (ms), direction and limit. Errors are
// { error: { message, code, statusCode } }; one 429 on the way.

const ORIGIN = 'https://rest.ably.io';
const KEY = 'xVLyHw.recKey:recordedSecret';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const pad = (n) => String(n).padStart(2, '0');
const id = (t, unit) => { const d = new Date(t); const day = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; return unit === 'hour' ? `${day}:${pad(d.getUTCHours())}` : day; };

const createAblyApi = () => {
  let calls = 0;
  const entries = (k) => ({ 'messages.all.all.count': 100 + k, 'messages.all.all.data': 2048 + k, 'messages.inbound.all.all.count': 60, 'messages.outbound.all.all.count': 40 + k, 'messages.persisted.all.count': 5, 'connections.all.peak': 12, 'channels.peak': 4, 'apiRequests.all.succeeded': 30, 'apiRequests.all.failed': 1, 'apiRequests.tokenRequests.succeeded': 7 });
  const stat = (t, unit, k) => ({ intervalId: id(t, unit), unit, appId: 'xVLyHw', schema: 'https://schemas.ably.com/json/app-stats-0.0.5.json', inProgress: undefined, entries: entries(k) });
  const hourly = [];
  for (let k = 0; k < 1500; k += 1) hourly.push(stat(T0 - 1500 * H + k * H, 'hour', k));
  const daily = [];
  for (let k = 0; k < 62; k += 1) daily.push(stat(T0 - 62 * 24 * H + k * 24 * H, 'day', k));
  const channels = [];
  for (let k = 1; k <= 1150; k += 1) channels.push({ channelId: `room:${k}`, status: { isActive: true, occupancy: { metrics: { connections: k % 5, publishers: 1, subscribers: k % 5, presenceConnections: 0, presenceMembers: 0, presenceSubscribers: 0 } } } });
  const startOf = (rows, unit, ms) => rows.filter((r) => Date.parse(unit === 'hour' ? `${r.intervalId.slice(0, 10)}T${r.intervalId.slice(11)}:00:00Z` : `${r.intervalId}T00:00:00Z`) >= ms);
  const paged = (rows, req, path) => {
    const lim = Math.min(Number(req.query.get('limit') || 100), 1000);
    const off = Number(req.query.get('offset') || 0);
    const headers = {};
    if (off + lim < rows.length) { const q = new URLSearchParams(req.query); q.set('offset', String(off + lim)); headers.link = `<./${path}?${q}>; rel="next"`; }
    return { headers, json: rows.slice(off, off + lim) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(KEY).toString('base64')}`) return { status: 401, json: { error: { message: 'Invalid credentials', code: 40101, statusCode: 401, href: 'https://help.ably.io/error/40101' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { message: 'Rate limit exceeded', code: 42910, statusCode: 429 } } };
    if (req.path === '/stats') {
      const unit = req.query.get('unit') || 'minute';
      const rows = unit === 'hour' ? hourly : unit === 'day' ? daily : [];
      const ms = Number(req.query.get('start') || 0);
      return paged(startOf(rows, unit, ms), req, 'stats');
    }
    if (req.path === '/channels') return paged(channels, req, 'channels');
    return { status: 404, json: { error: { message: 'Not found', code: 40400, statusCode: 404 } } };
  };
  const advance = () => {
    hourly.push({ ...stat(T0, 'hour', 9999), inProgress: '2026-01-01:00:30' });
    hourly[hourly.length - 2].entries['messages.all.all.count'] = 1;
    channels.pop();
    channels[0].status.occupancy.metrics.connections = 50;
  };
  return { key: KEY, handler, advance };
};

module.exports = { createAblyApi, ORIGIN };
