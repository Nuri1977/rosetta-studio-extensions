'use strict';
// Recorded Vidyard answers for the tests, written by hand in the shape of
// Vidyard's Dashboard API documentation (developer.vidyard.com, API v1 videos
// and players); NOT captured from a real account. Every name in it is made
// up.
//
// auth_token query parameter. With per_page and page, lists are { videos |
// players, summary: { page, per_page, count } }, at most 200 a page. A refused
// token is HTTP 401; one 429 on the way.

const ORIGIN = 'https://api.vidyard.com';
const TOKEN = 'vidyard-recorded-token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');

const createVidyardApi = () => {
  let calls = 0;
  const videos = [];
  for (let k = 1; k <= 470; k += 1) videos.push({ id: 880000 + k, uuid: `vYd${k}uuidAbc`, name: `Demo ${k}`, upload_url: null, description: k % 2 ? 'Product walkthrough' : null, notes: null, audio_gain: 0, webhook_url: null, sync: 'sync', status: k % 23 ? 'ready' : 'processing', error_message: null, created_at: iso(T0 - k * H * 6), updated_at: iso(T0 - k * H) });
  const players = [];
  for (let k = 1; k <= 205; k += 1) players.push({ id: 330000 + k, uuid: `pLy${k}uuidXyz`, name: `Player ${k}`, created_at: iso(T0 - k * H * 6), updated_at: iso(T0 - k * H) });
  const page = (key, rows, req) => {
    const per = Math.min(Number(req.query.get('per_page') || 20), 200);
    const n = Number(req.query.get('page') || 1);
    return { json: { [key]: rows.slice((n - 1) * per, n * per), summary: { page: n, per_page: per, count: rows.length } } };
  };
  const handler = (req) => {
    if (req.query.get('auth_token') !== TOKEN) return { status: 401, json: { error: 'Invalid auth token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (req.path === '/dashboard/v1/videos') return page('videos', [...videos].sort((a, b) => a.id - b.id), req);
    if (req.path === '/dashboard/v1/players') return page('players', players, req);
    return { status: 404, json: { error: 'Not found' } };
  };
  const advance = () => {
    videos.push({ ...videos[0], id: 899999, uuid: 'vYdNew', name: 'New demo', created_at: iso(T0 + H) });
    videos[22].status = 'ready';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createVidyardApi, ORIGIN };
