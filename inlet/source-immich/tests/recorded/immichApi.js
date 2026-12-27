'use strict';
// Recorded Immich API for the tests, written by hand in the shape of the
// Immich API reference (api.immich.app); NOT captured from a real server.
// Every name and address in it is made up.
//
// x-api-key header. Assets come from POST /api/search/metadata, which takes
// { page, size, updatedAfter } and answers { assets: { items, nextPage } }
// (nextPage is text, null on the last page). People page with page and size
// and say hasNextPage. Errors are { message, error, statusCode }; one 429.

const ORIGIN = 'https://photos.example.com';
const KEY = 'immich_recorded';
const HOUR = 3600 * 1000;

const createImmichApi = () => {
  let calls = 0;
  const T0 = Date.now() - 40 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const asset = (k) => ({ id: `a-${k}`, type: k % 5 ? 'IMAGE' : 'VIDEO', ownerId: 'u-1', deviceId: 'phone', libraryId: null, originalFileName: `IMG_${1000 + k}.${k % 5 ? 'jpg' : 'mp4'}`, originalMimeType: k % 5 ? 'image/jpeg' : 'video/mp4', fileCreatedAt: iso(T0 + k * HOUR), fileModifiedAt: iso(T0 + k * HOUR), localDateTime: iso(T0 + k * HOUR), updatedAt: iso(T0 + k * HOUR + 60000), isFavorite: k === 3, isArchived: false, isTrashed: false, visibility: 'timeline', duration: k % 5 ? '0:00:00.00000' : '0:00:12.50000', checksum: `c${k}`, originalPath: '/not-read', exifInfo: { latitude: 1 } });
  const assets = Array.from({ length: 260 }, (_, k) => asset(k + 1));
  const albums = [{ id: 'al-1', albumName: 'Holiday', description: '', ownerId: 'u-1', owner: { id: 'u-1' }, assetCount: 40, shared: true, hasSharedLink: false, isActivityEnabled: true, startDate: iso(T0), endDate: iso(T0 + 40 * HOUR), createdAt: iso(T0), updatedAt: iso(T0 + HOUR), albumUsers: [] }];
  const people = Array.from({ length: 3 }, (_, k) => ({ id: `p-${k + 1}`, name: k === 2 ? '' : `Person ${k + 1}`, birthDate: k === 0 ? '1990-04-02' : null, isHidden: k === 2, isFavorite: false, thumbnailPath: '/not-read', updatedAt: iso(T0) }));
  const tags = [{ id: 't-1', name: 'trips', value: 'trips', color: '#ff0000', parentId: null, createdAt: iso(T0), updatedAt: iso(T0) }, { id: 't-2', name: 'japan', value: 'trips/japan', color: null, parentId: 't-1', createdAt: iso(T0), updatedAt: iso(T0) }];
  const users = [{ id: 'u-1', email: 'owner@example.com', name: 'Owner', avatarColor: 'primary', profileImagePath: '' }, { id: 'u-2', email: 'friend@example.com', name: 'Friend', avatarColor: 'pink', profileImagePath: '' }];
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { message: 'Invalid API key', error: 'Unauthorized', statusCode: 401 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', statusCode: 429 } };
    const p = req.path.replace('/api', '');
    if (p === '/users/me') return { json: users[0] };
    if (p === '/search/metadata' && req.method === 'POST') {
      const b = req.body || {};
      if (typeof b.page !== 'number' || b.size !== 250) return { status: 400, json: { message: ['page must be a number'], error: 'Bad Request', statusCode: 400 } };
      const after = b.updatedAfter ? Date.parse(b.updatedAfter) : 0;
      const hits = assets.filter((a) => Date.parse(a.updatedAt) >= after).sort((x, y) => y.fileCreatedAt.localeCompare(x.fileCreatedAt));
      const items = hits.slice((b.page - 1) * b.size, b.page * b.size);
      return { json: { albums: { total: 0, count: 0, items: [], facets: [], nextPage: null }, assets: { total: items.length, count: items.length, items, facets: [], nextPage: b.page * b.size < hits.length ? String(b.page + 1) : null } } };
    }
    if (p === '/albums') return { json: albums };
    if (p === '/people') {
      const n = Number(req.query.get('page') || 1);
      const size = Number(req.query.get('size') || 500);
      return { json: { total: people.length, hidden: 1, hasNextPage: n * size < people.length, people: people.slice((n - 1) * size, n * size) } };
    }
    if (p === '/tags') return { json: tags };
    if (p === '/users') return { json: users };
    return { status: 404, json: { message: 'Cannot GET', error: 'Not Found', statusCode: 404 } };
  };
  const advance = () => {
    const now = iso(Date.now());
    assets[0] = { ...assets[0], isFavorite: true, updatedAt: now };
    assets.push({ ...asset(261), updatedAt: now });
  };
  return { handler, key: KEY, advance };
};

module.exports = { createImmichApi, ORIGIN };
