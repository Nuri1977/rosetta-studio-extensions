'use strict';
// Recorded Meilisearch API for the tests, written by hand in the shape of
// Meilisearch's API reference (meilisearch.com/docs/reference/api); NOT
// captured from a real instance. Every name and ID in it is made up.
//
// Bearer key. Indexes and keys page with limit and offset and give total;
// tasks come newest first and page with from and next; afterEnqueuedAt keeps
// the tasks enqueued after that time. Times carry nanoseconds, as Meilisearch
// writes them.

const ORIGIN = 'https://search.example.com';
const KEY = 'meili_recorded';

const createMeilisearchApi = () => {
  let calls = 0;
  const t = (h) => new Date(Date.UTC(2026, 9, 1, 8) + h * 3600000).toISOString().replace('.000Z', '.123456789Z');
  const indexes = [{ uid: 'movies', primaryKey: 'id', createdAt: t(0), updatedAt: t(5) }, { uid: 'books', primaryKey: 'isbn', createdAt: t(1), updatedAt: t(2) }];
  const stats = { movies: { numberOfDocuments: 19547, rawDocumentDbSize: 10240000, avgDocumentSize: 520, isIndexing: false, numberOfEmbeddings: 0, numberOfEmbeddedDocuments: 0, fieldDistribution: { id: 19547, title: 19547 } }, books: { numberOfDocuments: 3, rawDocumentDbSize: 4096, avgDocumentSize: 120, isIndexing: true, numberOfEmbeddings: 0, numberOfEmbeddedDocuments: 0, fieldDistribution: { isbn: 3 } } };
  const task = (k) => ({ uid: k, batchUid: k, indexUid: k % 2 ? 'movies' : 'books', status: 'succeeded', type: 'documentAdditionOrUpdate', canceledBy: null, details: { receivedDocuments: 10, indexedDocuments: 10 }, error: null, duration: 'PT0.5S', enqueuedAt: t(k), startedAt: t(k), finishedAt: t(k) });
  const tasks = Array.from({ length: 101 }, (_, k) => task(k + 1));
  const keys = [{ name: 'Default Search API Key', description: 'Use it to search from the frontend', key: 'secret-search', uid: 'aaaa-1', actions: ['search'], indexes: ['*'], expiresAt: null, createdAt: t(0), updatedAt: t(0) }, { name: 'Default Admin API Key', description: 'Use it for anything that is not a search operation.', key: 'secret-admin', uid: 'aaaa-2', actions: ['*'], indexes: ['*'], expiresAt: null, createdAt: t(0), updatedAt: t(0) }];
  const page = (list, req) => {
    const limit = Number(req.query.get('limit') || 20); const offset = Number(req.query.get('offset') || 0);
    return { json: { results: list.slice(offset, offset + limit), offset, limit, total: list.length } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 403, json: { message: 'The provided API key is invalid.', code: 'invalid_api_key', type: 'auth', link: 'https://docs.meilisearch.com/errors#invalid_api_key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/version') return { json: { commitSha: 'abc', commitDate: t(0), pkgVersion: '1.12.0' } };
    if (req.path === '/indexes') return page(indexes, req);
    const m = req.path.match(/^\/indexes\/([^/]+)\/stats$/);
    if (m) return stats[m[1]] ? { json: stats[m[1]] } : { status: 404, json: { message: `Index \`${m[1]}\` not found.` } };
    if (req.path === '/tasks') {
      const after = req.query.get('afterEnqueuedAt'); const limit = Number(req.query.get('limit') || 20);
      const from = req.query.get('from') ? Number(req.query.get('from')) : Infinity;
      const rows = tasks.filter((x) => !after || Date.parse(x.enqueuedAt) > Date.parse(after)).sort((a, b) => b.uid - a.uid).filter((x) => x.uid <= from);
      const results = rows.slice(0, limit);
      return { json: { results, total: tasks.length, limit, from: results.length ? results[0].uid : null, next: rows.length > limit ? rows[limit].uid : null } };
    }
    if (req.path === '/keys') return page(keys, req);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { tasks.push(task(102)); indexes.push({ uid: 'songs', primaryKey: 'id', createdAt: t(102), updatedAt: t(102) }); stats.songs = { ...stats.books, numberOfDocuments: 0, isIndexing: false }; };
  return { handler, key: KEY, advance };
};

module.exports = { createMeilisearchApi, ORIGIN };
