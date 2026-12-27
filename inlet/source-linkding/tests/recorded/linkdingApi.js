'use strict';
// Recorded linkding REST API for the tests, written by hand in the shape of
// linkding's API documentation (linkding.link/api); NOT captured from a real
// server. Every name and address in it is made up.
//
// Authorization: Token header. Lists are { count, next, previous, results },
// paged by limit and offset through the next link. Errors carry { detail };
// one 429.

const ORIGIN = 'https://links.example.com';
const TOKEN = 'ld_recorded';
const HOUR = 3600 * 1000;

const createLinkdingApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const tags = ['news', 'dev', 'read-later', 'recipes'].map((name, k) => ({ id: k + 1, name, date_added: iso(T0) }));
  const bookmark = (id, k, archived) => ({ id, url: `https://site.example.net/${id}`, title: `Page ${id}`, description: '', notes: '', web_archive_snapshot_url: '', favicon_url: '', preview_image_url: '', is_archived: archived, unread: id % 4 === 0, shared: false, tag_names: [tags[id % 4].name], date_added: iso(T0 + k * HOUR), date_modified: iso(T0 + k * HOUR), website_title: null, website_description: null });
  const bookmarks = Array.from({ length: 130 }, (_, k) => bookmark(k + 1, k + 1, false));
  const archived = Array.from({ length: 12 }, (_, k) => bookmark(k + 201, k + 1, true));
  const page = (all, req) => {
    const since = req.query.get('modified_since');
    const rows = since ? all.filter((b) => Date.parse(b.date_modified) >= Date.parse(since)) : all;
    const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit') || 100);
    const next = new URLSearchParams(req.query); next.set('offset', String(off + lim));
    return { json: { count: rows.length, next: off + lim < rows.length ? `${ORIGIN}${req.path}?${next}` : null, previous: null, results: rows.slice(off, off + lim) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/api/bookmarks/') return page(bookmarks, req);
    if (req.path === '/api/bookmarks/archived/') return page(archived, req);
    if (req.path === '/api/tags/') return page(tags, req);
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => {
    bookmarks[9] = { ...bookmarks[9], unread: false, tag_names: ['dev', 'news'], date_modified: iso(Date.now()) };
    bookmarks.push({ ...bookmark(131, 0, false), date_modified: iso(Date.now()) });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createLinkdingApi, ORIGIN };
