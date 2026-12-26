'use strict';
// Recorded Transistor API v1 for the tests, written by hand in the shape of
// Transistor's API documentation (developers.transistor.fm); NOT captured from
// a real account. Every name and address in it is made up.
//
// x-api-key header. JSON:API answers { data: [{ id, type, attributes,
// relationships }], meta: { currentPage, totalPages, totalCount } } paged by
// pagination[page] and pagination[per]. Errors are { errors: [{ title }] };
// one 429.

const ORIGIN = 'https://api.transistor.fm';
const KEY = 'tf_recorded';
const DAY = 24 * 3600 * 1000;

const createTransistorApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const show = (k, priv) => ({ id: String(k), type: 'show', attributes: { title: `Show ${k}`, description: 'Talk', author: 'Host', category: 'Technology', secondary_category: null, explicit: false, language: 'en', website: `https://show${k}.example.com`, feed_url: `https://feeds.example.com/show${k}`, image_url: null, private: priv, show_type: 'episodic', keywords: 'data,tools', copyright: null, created_at: iso(T0), updated_at: iso(T0 + DAY) }, relationships: { episodes: { data: [] } } });
  const shows = [show(1, false), show(2, true)];
  const episode = (k, s) => ({ id: String(500 + k), type: 'episode', attributes: { title: `Episode ${k}`, number: k, season: 1, type: 'full', status: k % 10 ? 'published' : 'draft', summary: '', duration: 1800 + k, explicit: false, keywords: '', alternate_url: null, media_url: `https://media.example.com/${k}.mp3`, image_url: null, share_url: `https://share.example.com/${k}`, published_at: k % 10 ? iso(T0 + k * DAY / 2) : null, created_at: iso(T0 + k * DAY / 2), updated_at: iso(T0 + k * DAY / 2) }, relationships: { show: { data: { id: String(s), type: 'show' } } } });
  const episodes = Array.from({ length: 110 }, (_, k) => episode(110 - k, k % 3 ? 1 : 2));
  const subscribers = { 2: [{ id: 's1', type: 'subscriber', attributes: { email: 'member@example.com', status: 'active', last_notified_at: null, created_at: iso(T0), updated_at: iso(T0) } }] };
  const dmy = (t) => { const d = new Date(t); const p = (x) => String(x).padStart(2, '0'); return `${p(d.getUTCDate())}-${p(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`; };
  const downloads = (s) => Array.from({ length: 14 }, (_, k) => ({ date: dmy(Date.now() - (14 - k) * DAY), downloads: s * 10 + k }));
  const page = (all, req) => {
    const p = Number(req.query.get('pagination[page]') || 1); const per = Number(req.query.get('pagination[per]') || 10);
    return { json: { data: all.slice((p - 1) * per, p * per), meta: { currentPage: p, totalPages: Math.max(1, Math.ceil(all.length / per)), totalCount: all.length } } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { errors: [{ title: 'Unauthorized' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ title: 'Too many requests' }] } };
    if (req.path === '/v1' || req.path === '/v1/') return { json: { data: { id: 'u1', type: 'user', attributes: { name: 'Podcast Host', time_zone: 'Europe/Skopje', created_at: iso(T0) } } } };
    if (req.path === '/v1/shows') return page(shows, req);
    if (req.path === '/v1/episodes') return page(episodes, req);
    if (req.path === '/v1/subscribers') { const s = subscribers[req.query.get('show_id')]; return s ? page(s, req) : { status: 404, json: { errors: [{ title: 'Not found' }] } }; }
    const m = req.path.match(/^\/v1\/analytics\/(\d+)$/);
    if (m) return { json: { data: { id: m[1], type: 'show_analytics', attributes: { downloads: downloads(Number(m[1])), start_date: dmy(Date.now() - 14 * DAY), end_date: dmy(Date.now() - DAY) } } } };
    return { status: 404, json: { errors: [{ title: 'Not found' }] } };
  };
  return { handler, token: KEY, advance: () => episodes.unshift(episode(111, 2)) };
};

module.exports = { createTransistorApi, ORIGIN };
