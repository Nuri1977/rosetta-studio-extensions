'use strict';
// Recorded Audiobookshelf API for the tests, written by hand in the shape of
// its API documentation (api.audiobookshelf.org); NOT captured from a real
// server. Every title and ID in it is made up.
//
// Bearer token. Library items and listening sessions page from page 0; times
// are in milliseconds.

const ORIGIN = 'https://abs.example.com';
const TOKEN = 'abs_recorded';

const createAudiobookshelfApi = () => {
  let calls = 0;
  const ms = (k) => Date.parse('2026-10-01T08:00:00Z') + k * 60000;
  const libraries = [{ id: 'lib_1', name: 'Audiobooks', folders: [{ id: 'f1', fullPath: '/audiobooks' }], displayOrder: 1, icon: 'audiobookshelf', mediaType: 'book', provider: 'google', settings: {}, createdAt: ms(0), lastUpdate: ms(0) }, { id: 'lib_2', name: 'Podcasts', folders: [], displayOrder: 2, icon: 'podcast', mediaType: 'podcast', provider: 'itunes', settings: {}, createdAt: ms(0), lastUpdate: ms(0) }];
  const item = (k, lib = 'lib_1') => ({ id: `li_${k}`, ino: String(k), libraryId: lib, folderId: 'f1', path: `/audiobooks/Book ${k}`, relPath: `Book ${k}`, isFile: false, mtimeMs: ms(k), ctimeMs: ms(k), birthtimeMs: ms(k), addedAt: ms(k), updatedAt: ms(k), isMissing: false, isInvalid: false, mediaType: lib === 'lib_1' ? 'book' : 'podcast', media: { metadata: { title: `Book ${k}`, subtitle: null, authorName: 'Author A', narratorName: 'Reader R', seriesName: '', genres: ['Fiction'], publishedYear: '2020', publisher: 'Press', isbn: null, asin: `B0${k}`, language: 'English', explicit: false }, coverPath: null, tags: ['fav'], numTracks: 3, numAudioFiles: 3, numChapters: 10, duration: 36000.5, size: 500000000 }, numFiles: 4, size: 500000100 });
  const items = { lib_1: Array.from({ length: 101 }, (_, k) => item(k + 1)), lib_2: [item(900, 'lib_2')] };
  const authors = { lib_1: [{ id: 'au_1', asin: null, name: 'Author A', description: null, imagePath: null, addedAt: ms(1), updatedAt: ms(1), numBooks: 101 }], lib_2: [] };
  const collections = [{ id: 'col_1', libraryId: 'lib_1', userId: 'usr_1', name: 'Road trip', description: null, books: [{ id: 'li_1' }], lastUpdate: ms(2), createdAt: ms(2) }];
  const session = (k) => ({ id: `ses_${k}`, userId: 'usr_1', libraryId: 'lib_1', libraryItemId: `li_${(k % 3) + 1}`, episodeId: null, mediaType: 'book', mediaMetadata: {}, chapters: [], displayTitle: `Book ${(k % 3) + 1}`, displayAuthor: 'Author A', coverPath: null, duration: 36000.5, playMethod: 0, mediaPlayer: 'html5', deviceInfo: { browserName: 'Firefox' }, serverVersion: '2.17.0', date: '2026-10-01', dayOfWeek: 'Thursday', timeListening: 600 + k, startTime: 0, currentTime: 600 + k, startedAt: ms(k), updatedAt: ms(k + 1) });
  const sessions = Array.from({ length: 101 }, (_, k) => session(k + 1));
  const progress = [{ id: 'mp_1', libraryItemId: 'li_1', episodeId: null, duration: 36000.5, progress: 0.25, currentTime: 9000, isFinished: false, hideFromContinueListening: false, lastUpdate: ms(5), startedAt: ms(1), finishedAt: null }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, text: 'Unauthorized' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too many requests' };
    if (req.path === '/api/me') return { json: { id: 'usr_1', username: 'sam', type: 'root', mediaProgress: progress } };
    if (req.path === '/api/libraries') return { json: { libraries } };
    const m = req.path.match(/^\/api\/libraries\/(lib_\d)\/(items|authors)$/);
    if (m && m[2] === 'items') {
      const limit = Number(req.query.get('limit')); const p = Number(req.query.get('page'));
      return { json: { results: items[m[1]].slice(p * limit, (p + 1) * limit), total: items[m[1]].length, limit, page: p, sortDesc: false, mediaType: 'book', minified: false, collapseseries: false } };
    }
    if (m) return { json: { authors: authors[m[1]] } };
    if (req.path === '/api/collections') return { json: { collections } };
    if (req.path === '/api/me/listening-sessions') {
      const n = Number(req.query.get('itemsPerPage')); const p = Number(req.query.get('page'));
      const rows = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);
      return { json: { total: rows.length, numPages: Math.ceil(rows.length / n), page: p, itemsPerPage: n, sessions: rows.slice(p * n, (p + 1) * n) } };
    }
    return { status: 404, text: 'Not Found' };
  };
  const advance = () => { sessions.push(session(102)); items.lib_1.push(item(102)); progress.push({ ...progress[0], id: 'mp_2', libraryItemId: 'li_2' }); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createAudiobookshelfApi, ORIGIN };
