'use strict';
// Recorded Komga REST API for the tests, written by hand in the shape of
// Komga's API documentation (komga.org/docs/openapi); NOT captured from a real
// server. Every name and ID in it is made up.
//
// X-API-Key header. Series, books, collections and read lists come as Spring
// pages ({ content, number, size, totalPages, last }) with page from 0 and
// size; libraries come whole as a plain array.

const ORIGIN = 'https://komga.example.com';
const KEY = 'komga_recorded';

const createKomgaApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01T08:${String(Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}Z`;
  const libraries = [{ id: 'L1', name: 'Comics', root: '/data/comics', unavailable: false, scanInterval: 'EVERY_6H', importComicInfoBook: true, importEpubBook: true, seriesCover: 'FIRST', oneshotsDirectory: null }];
  const series = [1, 2].map((k) => ({ id: `S${k}`, libraryId: 'L1', name: `Series ${k}`, url: `/data/comics/Series ${k}`, created: t(k), lastModified: t(k), fileLastModified: t(k), booksCount: k === 1 ? 100 : 1, booksReadCount: 3, booksUnreadCount: 97, booksInProgressCount: 0, metadata: { status: k === 1 ? 'ONGOING' : 'ENDED', title: `Series ${k}`, publisher: 'Pub', ageRating: 12, language: 'en', genres: ['Action'], tags: [] }, booksMetadata: { authors: [{ name: 'A', role: 'writer' }], releaseDate: '2020-01-01' }, deleted: false, oneshot: k === 2 }));
  const book = (k) => ({ id: `B${k}`, seriesId: k > 100 ? 'S2' : 'S1', seriesTitle: k > 100 ? 'Series 2' : 'Series 1', libraryId: 'L1', name: `Issue ${k}`, url: `/data/comics/Series 1/Issue ${k}.cbz`, number: k, created: t(k), lastModified: t(k), fileLastModified: t(k), sizeBytes: 20000000 + k, size: '19 MiB', media: { status: 'READY', mediaType: 'application/zip', pagesCount: 24, comment: '' }, metadata: { title: `Issue ${k}`, summary: '', number: String(k), releaseDate: '2020-02-01', authors: [] }, readProgress: k <= 3 ? { page: 24, completed: true, readDate: t(k) } : null, deleted: false, fileHash: `h${k}`, oneshot: false });
  const books = Array.from({ length: 101 }, (_, k) => book(k + 1));
  const collections = [{ id: 'C1', name: 'Favourites', ordered: false, seriesIds: ['S1'], createdDate: t(1), lastModifiedDate: t(2), filtered: false }];
  const readlists = [{ id: 'R1', name: 'Event order', summary: 'Made up.', ordered: true, bookIds: ['B2', 'B1'], createdDate: t(1), lastModifiedDate: t(3), filtered: false }];
  const page = (list, req) => {
    const size = Number(req.query.get('size') || 20); const p = Number(req.query.get('page') || 0);
    const totalPages = Math.max(1, Math.ceil(list.length / size));
    return { json: { content: list.slice(p * size, (p + 1) * size), number: p, size, totalElements: list.length, totalPages, first: p === 0, last: p >= totalPages - 1, empty: list.length === 0 } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { timestamp: t(0), status: 401, error: 'Unauthorized', path: req.path } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too Many Requests' } };
    if (req.path === '/api/v2/users/me') return { json: { id: 'U1', email: 'reader@example.com', roles: ['ADMIN'] } };
    if (req.path === '/api/v1/libraries') return { json: libraries };
    if (req.path === '/api/v1/series') return page(series, req);
    if (req.path === '/api/v1/books') return page(books, req);
    if (req.path === '/api/v1/collections') return page(collections, req);
    if (req.path === '/api/v1/readlists') return page(readlists, req);
    return { status: 404, json: { error: 'Not Found' } };
  };
  const advance = () => { books.push(book(102)); readlists.push({ ...readlists[0], id: 'R2', name: 'Second list', bookIds: ['B102'] }); };
  return { handler, key: KEY, advance };
};

module.exports = { createKomgaApi, ORIGIN };
