'use strict';
// Recorded Simplecast API for the tests, written by hand in the shape of the
// Simplecast API documentation (apidocs.simplecast.com); NOT captured from a
// real account. Every name and number in it is made up.
//
// API token (Authorization: Bearer <token>) on https://api.simplecast.com.
// Lists take limit and offset and answer { collection: [...], count, pages: {
// total, current, limit, previous, next: { href } } }; next is null on the
// last page. Errors are { error }; one 429.

const ORIGIN = 'https://api.simplecast.com';
const KEY = 'recorded_simplecast_token';

const createSimplecastApi = () => {
  let calls = 0;
  const podcasts = [
    { id: '7c0c4a4b-3b4f-4b7a-9a3b-1f3c2b9a0001', title: 'Build Notes', status: 'published', account: { id: 'acc-1' }, episodes: { count: 215 }, image_url: 'https://image.example.com/build.png', created_at: '2025-11-01T10:00:00Z', updated_at: '2026-01-10T10:00:00Z' },
    { id: '7c0c4a4b-3b4f-4b7a-9a3b-1f3c2b9a0002', title: 'Side Stories', status: 'draft', account: { id: 'acc-1' }, episodes: { count: 1 }, created_at: '2025-12-01T10:00:00Z', updated_at: '2025-12-01T10:00:00Z' },
  ];
  const episodes = { [podcasts[0].id]: [], [podcasts[1].id]: [{ id: 'ep-side-1', title: 'Pilot', number: 1, season: { number: 1 }, type: 'full', status: 'draft', description: '', duration: null, published_at: null, scheduled_for: null, created_at: '2025-12-02T10:00:00Z', updated_at: '2025-12-02T10:00:00Z' }] };
  const add = (k) => episodes[podcasts[0].id].push({ id: `ep-${String(k).padStart(4, '0')}`, title: `Episode ${k + 1}`, number: k + 1, season: { number: 1 + Math.floor(k / 100) }, type: 'full', status: 'published', description: 'Notes', duration: 1800 + k, published_at: '2026-01-05T08:00:00Z', created_at: '2026-01-04T08:00:00Z', updated_at: '2026-01-05T08:00:00Z' });
  for (let k = 0; k < 215; k += 1) add(k);
  const page = (req, list) => {
    const limit = Number(req.query.get('limit') || 10);
    const offset = Number(req.query.get('offset') || 0);
    const link = (o) => ({ href: `${ORIGIN}${req.path}?limit=${limit}&offset=${o}` });
    return { json: { collection: list.slice(offset, offset + limit), count: list.length, pages: { total: Math.ceil(list.length / limit), current: Math.floor(offset / limit) + 1, limit, previous: offset > 0 ? link(offset - limit) : null, next: offset + limit < list.length ? link(offset + limit) : null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (req.path === '/podcasts') return page(req, podcasts);
    const m = req.path.match(/^\/podcasts\/([^/]+)\/episodes$/);
    if (m && episodes[m[1]]) return page(req, episodes[m[1]]);
    return { status: 404, json: { error: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => add(215) };
};

module.exports = { createSimplecastApi, ORIGIN };
