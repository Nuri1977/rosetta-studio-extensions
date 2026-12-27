'use strict';
// Recorded Raindrop.io REST API for the tests, written by hand in the shape of
// the Raindrop.io API documentation (developer.raindrop.io); NOT captured from
// a real account. Every name and link in it is made up.
//
// Bearer token on https://api.raindrop.io/rest/v1. /raindrops/<collection>
// (0 is everything but the trash, -99 the trash) takes page (from 0), perpage
// (at most 50) and sort, and answers { result, items, count }. Collections
// and tags answer { result, items }. Errors are { result: false, error,
// errorMessage }; one 429.

const ORIGIN = 'https://api.raindrop.io';
const TOKEN = 'raindrop_recorded_token';

const createRaindropApi = () => {
  let calls = 0;
  const drops = [];
  const addDrop = (k, trash = false) => drops.push({ _id: 4000 + k, title: `Page ${k}`, excerpt: 'A page', note: '', type: 'link', link: `https://example.com/${k}`, domain: 'example.com', cover: '', tags: k % 2 ? ['read'] : [], important: k === 0, broken: false, removed: trash, highlights: k === 1 ? [{ _id: 'h1', text: 'quote' }] : [], collection: { $ref: 'collections', $id: trash ? -99 : 11 }, collectionId: trash ? -99 : 11, creatorRef: { _id: 1, name: 'Ana' }, created: '2026-03-01T10:00:00.000Z', lastUpdate: '2026-03-02T10:00:00.000Z' });
  for (let k = 0; k < 120; k += 1) addDrop(k);
  addDrop(500, true);
  const coll = (id, title, parent) => ({ _id: id, title, description: '', count: 60, public: false, view: 'list', color: '#ff0000', sort: id, expanded: true, parent: parent ? { $id: parent } : undefined, access: { level: 4, draggable: true }, created: '2026-01-01T10:00:00.000Z', lastUpdate: '2026-01-01T10:00:00.000Z' });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { result: false, error: 'unauthorized', errorMessage: 'Incorrect access_token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { result: false, error: 'too_many_requests', errorMessage: 'Too many requests' } };
    if (req.path === '/rest/v1/user') return { json: { result: true, user: { _id: 1, fullName: 'Ana', email: 'ana@acme.example', pro: true } } };
    if (req.path === '/rest/v1/collections') return { json: { result: true, items: [coll(11, 'Reading')] } };
    if (req.path === '/rest/v1/collections/childrens') return { json: { result: true, items: [coll(12, 'Later', 11)] } };
    if (req.path === '/rest/v1/tags') return { json: { result: true, items: [{ _id: 'read', count: 60 }] } };
    const m = req.path.match(/^\/rest\/v1\/raindrops\/(-?\d+)$/);
    if (m) {
      const size = Math.min(50, Number(req.query.get('perpage') || 25));
      const n = Number(req.query.get('page') || 0);
      const all = drops.filter((d) => (m[1] === '-99' ? d.removed : !d.removed));
      return { json: { result: true, items: all.slice(n * size, (n + 1) * size), count: all.length, collectionId: Number(m[1]) } };
    }
    return { status: 404, json: { result: false, error: 'not_found', errorMessage: 'Not found' } };
  };
  // A new bookmark.
  return { token: TOKEN, handler, advance: () => addDrop(120) };
};

module.exports = { createRaindropApi, ORIGIN };
