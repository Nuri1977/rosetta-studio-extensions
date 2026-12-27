'use strict';
// Recorded Readwise API for the tests, written by hand in the shape of the
// Readwise API (readwise.io/api_deets) and Reader API (readwise.io/reader_api)
// documentation; NOT captured from a real account. Every title in it is made up.
//
// Authorization: Token header. v2 lists are { count, next, previous, results }
// paged by the next link; v3 lists are { count, nextPageCursor, results }.
// Errors carry { detail }; one 429.

const ORIGIN = 'https://readwise.io';
const TOKEN = 'rw_recorded';
const HOUR = 3600 * 1000;

const createReadwiseApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const book = (id, k) => ({ id, title: `Book ${id}`, author: 'A. Writer', readable_title: `Book ${id}`, source: 'kindle', cover_image_url: '', unique_url: null, book_tags: [], category: id % 3 ? 'books' : 'articles', document_note: '', summary: null, readwise_url: `https://readwise.io/bookreview/${id}`, source_url: null, asin: null, num_highlights: 4, last_highlight_at: iso(T0 + k * HOUR), updated: iso(T0 + k * HOUR), highlights_url: `https://readwise.io/bookreview/${id}`, tags: [] });
  const books = Array.from({ length: 12 }, (_, k) => book(k + 1, k + 1));
  const hl = (id, k) => ({ id, text: `Quote ${id}`, note: id % 5 ? '' : 'Remember this', location: id * 10, location_type: 'location', highlighted_at: iso(T0 + k * HOUR), url: null, color: 'yellow', updated: iso(T0 + k * HOUR), book_id: books[id % 12].id, tags: id % 7 ? [] : [{ id: 1, name: 'favorite' }] });
  const highlights = Array.from({ length: 1048 }, (_, k) => hl(k + 1, k / 10));
  const doc = (n, k) => ({ id: `01gw${String(n).padStart(6, '0')}`, url: `https://read.readwise.io/read/${n}`, source_url: `https://blog.example.net/${n}`, title: `Article ${n}`, author: 'B. Blogger', source: 'Reader RSS', category: 'article', location: n % 3 ? 'later' : 'archive', tags: {}, site_name: 'Example Blog', word_count: 900, created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + k * HOUR), notes: '', published_date: '2026-11-01', summary: '', image_url: '', parent_id: null, reading_progress: n % 3 ? 0 : 1, first_opened_at: null, last_opened_at: null, saved_at: iso(T0 + k * HOUR), last_moved_at: iso(T0 + k * HOUR) });
  const docs = Array.from({ length: 150 }, (_, k) => doc(k + 1, k + 1));
  const after = (rows, key, since, gt) => (since ? rows.filter((r) => (gt ? Date.parse(r[key]) > Date.parse(since) : Date.parse(r[key]) >= Date.parse(since))) : rows);
  const v2 = (all, key, req) => {
    const rows = after(all, key, req.query.get('updated__gt'), true);
    const p = Number(req.query.get('page') || 1); const size = Number(req.query.get('page_size') || 100);
    const q = new URLSearchParams(req.query); q.set('page', String(p + 1));
    return { json: { count: rows.length, next: p * size < rows.length ? `${ORIGIN}${req.path}?${q}` : null, previous: null, results: rows.slice((p - 1) * size, p * size) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled. Expected available in 1 second.' } };
    if (req.path === '/api/v2/books/') return v2(books, 'updated', req);
    if (req.path === '/api/v2/highlights/') return v2(highlights, 'updated', req);
    if (req.path === '/api/v3/list/') {
      const rows = after(docs, 'updated_at', req.query.get('updatedAfter'), true);
      const at = Number(req.query.get('pageCursor') || 0);
      return { json: { count: rows.length, nextPageCursor: at + 100 < rows.length ? String(at + 100) : null, results: rows.slice(at, at + 100) } };
    }
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => {
    const now = iso(Date.now());
    highlights.push({ ...hl(1049, 0), updated: now });
    books[0] = { ...books[0], num_highlights: 5, updated: now };
    docs[1] = { ...docs[1], location: 'archive', reading_progress: 1, updated_at: now };
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createReadwiseApi, ORIGIN };
