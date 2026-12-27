'use strict';
// Recorded Karakeep API v1 for the tests, written by hand in the shape of the
// Karakeep API documentation (docs.karakeep.app/API); NOT captured from a real
// server. Every title and ID in it is made up.
//
// Bearer key. Bookmarks and highlights page with limit and cursor and give
// nextCursor (null on the last page); lists and tags come whole.

const ORIGIN = 'https://karakeep.example.com';
const KEY = 'ak1_recorded';

const createKarakeepApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01T${String(8 + Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00.000Z`;
  const bm = (k) => ({ id: `bm${String(k).padStart(3, '0')}`, createdAt: t(k), modifiedAt: t(k), title: null, archived: false, favourited: k === 1, taggingStatus: 'success', summarizationStatus: null, note: null, summary: null, tags: [{ id: 'tg1', name: 'reading', attachedBy: 'human' }], content: { type: 'link', url: `https://example.org/post/${k}`, title: `Post ${k}`, description: 'Made up.', imageUrl: null, favicon: null, author: 'A. Writer', publisher: 'Example', datePublished: '2026-09-01T00:00:00.000Z', crawledAt: t(k) }, assets: [] });
  const bookmarks = Array.from({ length: 101 }, (_, k) => bm(k + 1));
  const lists = [{ id: 'ls1', name: 'Later', description: null, icon: '📚', parentId: null, type: 'manual', query: null, public: false }];
  const tags = [{ id: 'tg1', name: 'reading', numBookmarks: 101, numBookmarksByAttachedType: { ai: 0, human: 101 } }];
  const highlights = [{ id: 'hl1', bookmarkId: 'bm001', userId: 'u1', startOffset: 10, endOffset: 40, color: 'yellow', text: 'A line worth keeping.', note: null, createdAt: t(5) }];
  const page = (rows, req, key) => {
    const limit = Number(req.query.get('limit') || 20); const from = Number(req.query.get('cursor') || 0);
    const next = from + limit < rows.length ? String(from + limit) : null;
    return { json: { [key]: rows.slice(from, from + limit), nextCursor: next } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { code: 'UNAUTHORIZED', message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/api/v1/users/me') return { json: { id: 'u1', name: 'Sam', email: 'sam@example.com' } };
    if (req.path === '/api/v1/bookmarks') return page([...bookmarks].reverse(), req, 'bookmarks');
    if (req.path === '/api/v1/highlights') return page(highlights, req, 'highlights');
    if (req.path === '/api/v1/lists') return { json: { lists } };
    if (req.path === '/api/v1/tags') return { json: { tags } };
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { bookmarks.push(bm(102)); tags[0].numBookmarks = 102; highlights.push({ ...highlights[0], id: 'hl2', createdAt: t(9) }); };
  return { handler, key: KEY, advance };
};

module.exports = { createKarakeepApi, ORIGIN };
