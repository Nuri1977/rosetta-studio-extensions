'use strict';
// Recorded JWP Management API (v2) for the tests, written by hand in the shape
// of JW Player's API reference (docs.jwplayer.com, platform reference); NOT
// captured from a real property. Every name in it is made up.
//
// Bearer v2 API secret on api.jwplayer.com/v2/sites/<site_id>/. Lists take
// page (from 1), page_length and sort, and answer { <name>: [...], page,
// page_length, total }. Errors are { errors: [{ code, description }] }; one
// 429 on the way.

const ORIGIN = 'https://api.jwplayer.com';
const KEY = 'jw_recorded_secret';
const SITE = 'Abc12345';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createJwPlayerApi = () => {
  let calls = 0;
  const data = {
    media: [],
    playlists: [1, 2].map((k) => ({ id: `PL${k}`, type: 'playlist', metadata: { title: `List ${k}`, description: '', type: k === 1 ? 'manual' : 'dynamic' }, created: iso(T0 + k), last_modified: iso(T0 + k) })),
    players: [{ id: 'PLY1', type: 'player', metadata: { name: 'Default', autostart: false }, created: iso(T0), last_modified: iso(T0) }],
  };
  const add = (k) => data.media.push({ id: `M${String(k).padStart(7, '0')}`, type: 'media', media_type: 'video', status: k % 50 ? 'ready' : 'failed', error_message: k % 50 ? null : 'Transcode failed', external_id: null, duration: 60 + k, hosting_type: 'hosted', metadata: { title: `Clip ${k}`, description: `About ${k}`, author: 'Ana', category: 'News', permalink: '', language: 'en', tags: ['news', `t${k % 3}`], custom_params: { show: 'Daily' }, publish_start_date: iso(T0 + k * 1000), publish_end_date: null }, created: iso(T0 + k * 1000), last_modified: iso(T0 + k * 1000) });
  for (let k = 0; k < 1100; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ code: 'unauthorized', description: 'Invalid credentials' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: 'rate_limit', description: 'Too many requests' }] } };
    const m = req.path.match(/^\/v2\/sites\/([^/]+)\/(media|playlists|players)\/$/);
    if (!m) return { status: 404, json: { errors: [{ code: 'not_found', description: 'Not found' }] } };
    if (m[1] !== SITE) return { status: 404, json: { errors: [{ code: 'not_found', description: 'Site not found' }] } };
    const rows = data[m[2]];
    const len = Number(req.query.get('page_length') || 10);
    const n = Number(req.query.get('page') || 1);
    return { json: { [m[2]]: rows.slice((n - 1) * len, n * len), page: n, page_length: len, total: rows.length } };
  };
  return { key: KEY, site: SITE, handler, advance: () => { add(1100); data.media[1].metadata.title = 'Clip 1, retitled'; } };
};

module.exports = { createJwPlayerApi, ORIGIN };
