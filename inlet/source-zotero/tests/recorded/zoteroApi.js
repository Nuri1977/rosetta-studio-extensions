'use strict';
// Recorded Zotero answers for the tests, written by hand in the shape of the
// Zotero Web API v3 documentation (zotero.org/support/dev/web_api/v3);
// NOT captured from the real service. Every item in it is made up.
//
// A list is an array of { key, version, library, links, meta, data }, with
// Total-Results, Last-Modified-Version and a Link header (rel="next");
// ?since=V gives objects changed after library version V. A wrong key is a
// 403 with a text body.

const ORIGIN = 'https://api.zotero.org';
const USER = '475425';
const KEY = 'zsampleKeyForTests0000000';

const createZoteroApi = () => {
  let version = 0;
  const items = []; const collections = []; const searches = [];
  const library = { type: 'user', id: Number(USER), name: 'sample_user', links: {} };
  const bump = () => { version += 1; return version; };
  const addItem = (k) => {
    const v = bump();
    const attach = k % 10 === 0;
    items.push({ key: `IT${String(k).padStart(6, '0')}`, version: v, library, links: {}, meta: { creatorSummary: attach ? undefined : `Petrova et al.`, parsedDate: '2024-05-01', numChildren: attach ? undefined : k % 3 },
      data: { key: `IT${String(k).padStart(6, '0')}`, version: v, itemType: attach ? 'attachment' : k % 2 ? 'journalArticle' : 'book', title: `Sample item ${k}`, creators: attach ? undefined : [{ creatorType: 'author', firstName: 'Ana', lastName: 'Petrova' }], abstractNote: attach ? undefined : 'Sample abstract.', date: 'May 2024', publicationTitle: k % 2 ? 'Sample Journal' : undefined, publisher: k % 2 ? undefined : 'Sample Press', DOI: k % 2 ? `10.5555/z.${k}` : undefined, ISBN: k % 2 ? undefined : '978-0-000-00000-0', url: '', language: 'en', parentItem: attach ? `IT${String(k - 1).padStart(6, '0')}` : undefined, contentType: attach ? 'application/pdf' : undefined, filename: attach ? `item${k}.pdf` : undefined,
        tags: k % 4 ? [{ tag: 'malaria' }] : [{ tag: 'malaria' }, { tag: 'to read', type: 1 }], collections: k % 5 ? ['COL00001'] : [], relations: {}, dateAdded: '2025-01-02T10:00:00Z', dateModified: `2025-01-02T10:${String(k % 60).padStart(2, '0')}:00Z` } });
  };
  const addCollection = (k, parent) => { const v = bump(); collections.push({ key: `COL${String(k).padStart(5, '0')}`, version: v, library, links: {}, meta: { numCollections: parent ? 0 : 1, numItems: 10 * k }, data: { key: `COL${String(k).padStart(5, '0')}`, version: v, name: `Sample collection ${k}`, parentCollection: parent || false, relations: {} } }); };
  addCollection(1); addCollection(2, 'COL00001');
  for (let k = 1; k <= 230; k += 1) addItem(k);
  searches.push({ key: 'SRCH0001', version: bump(), library, links: {}, data: { key: 'SRCH0001', version, name: 'Unread', conditions: [{ condition: 'tag', operator: 'is', value: 'to read' }] } });
  const list = (req, all, base) => {
    const since = Number(req.query.get('since') || 0); const start = Number(req.query.get('start') || 0); const limit = Math.min(Number(req.query.get('limit') || 25), 100);
    const found = all.filter((o) => (o.version === undefined || o.version > since) && (req.query.get('includeTrashed') === '1' || !(o.data && o.data.deleted)));
    const headers = { 'total-results': String(found.length), 'last-modified-version': String(version) };
    if (start + limit < found.length) {
      const q = new URLSearchParams(req.query); q.set('start', String(start + limit));
      headers.link = `<${ORIGIN}${base}?${q}>; rel="next", <${ORIGIN}${base}?${q}>; rel="last"`;
    }
    return { headers, json: found.slice(start, start + limit) };
  };
  const handler = (req) => {
    if (req.headers['zotero-api-key'] !== KEY) return { status: 403, text: 'Invalid key' };
    const m = req.path.match(/^\/users\/(\d+)\/(items|collections|collections\/top|searches|tags)$/);
    if (!m || m[1] !== USER) return { status: 404, text: 'Not found' };
    if (m[2] === 'items') return list(req, items, req.path);
    if (m[2] === 'collections') return list(req, collections, req.path);
    if (m[2] === 'collections/top') return list(req, collections.filter((c) => !c.data.parentCollection), req.path);
    if (m[2] === 'searches') return list(req, searches, req.path);
    const counts = {};
    for (const it of items) for (const t of it.data.tags) { const id = `${t.tag}|${t.type || 0}`; counts[id] = (counts[id] || 0) + 1; }
    return list(req, Object.entries(counts).map(([id, n]) => ({ tag: id.split('|')[0], links: {}, meta: { type: Number(id.split('|')[1]), numItems: n } })), req.path);
  };
  const advance = () => {
    addItem(231);
    const it = items[2]; it.version = bump(); it.data.version = it.version; it.data.title = 'Sample item 3, revised';
    const old = items[5]; old.version = bump(); old.data.version = old.version; old.data.deleted = true;
  };
  return { handler, advance };
};

module.exports = { createZoteroApi, ORIGIN, USER, KEY };
