'use strict';
// Recorded Radarr API v3 for the tests, written by hand in the shape of
// Radarr's API documentation (radarr.video/docs/api); NOT captured from a real
// server. Every title and ID in it is made up.
//
// X-Api-Key header. History and queue page with page and pageSize and give
// totalRecords; the other lists come whole as plain arrays.

const ORIGIN = 'https://radarr.example.com';
const KEY = 'radarr_recorded';

const createRadarrApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01T${String(8 + Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00Z`;
  const movie = (k) => ({ id: k, title: `Movie ${k}`, originalTitle: `Movie ${k}`, sortTitle: `movie ${k}`, year: 2000 + k, status: 'released', overview: 'Made up.', inCinemas: '2020-05-01T00:00:00Z', physicalRelease: '2020-09-01T00:00:00Z', digitalRelease: null, runtime: 100 + k, tmdbId: 1000 + k, imdbId: `tt000${k}`, monitored: k !== 2, hasFile: k === 1, isAvailable: true, qualityProfileId: 1, minimumAvailability: 'released', path: `/movies/Movie ${k}`, rootFolderPath: '/movies', studio: 'Studio', certification: 'PG', genres: ['Drama'], tags: [1], ratings: { tmdb: { votes: 10, value: 7.1 } }, sizeOnDisk: k === 1 ? 4500000000 : 0, added: '2026-09-01T10:00:00Z' });
  const movies = [1, 2, 3].map(movie);
  const hist = (k) => ({ id: k, movieId: (k % 3) + 1, sourceTitle: `Movie.${k}.1080p`, languages: [{ id: 1, name: 'English' }], quality: { quality: { id: 7, name: 'Bluray-1080p' } }, customFormats: [], customFormatScore: 0, qualityCutoffNotMet: false, date: t(k), downloadId: `D${k}`, eventType: k % 2 ? 'grabbed' : 'downloadFolderImported', data: { indexer: 'Example' } });
  const history = Array.from({ length: 101 }, (_, k) => hist(k + 1));
  const queue = [{ id: 501, movieId: 3, title: 'Movie.3.2160p', status: 'downloading', trackedDownloadStatus: 'ok', trackedDownloadState: 'downloading', protocol: 'torrent', downloadClient: 'qBittorrent', indexer: 'Example', size: 1000, sizeleft: 400, timeleft: '00:10:00', estimatedCompletionTime: '2026-10-02T09:00:00Z', added: '2026-10-02T08:00:00Z', quality: { quality: { name: 'Bluray-2160p' } } }];
  const profiles = [{ id: 1, name: 'HD-1080p', upgradeAllowed: true, cutoff: 7, items: [{ allowed: true }], minFormatScore: 0, cutoffFormatScore: 0, formatItems: [] }];
  const tags = [{ id: 1, label: 'family' }, { id: 2, label: '4k' }];
  const page = (list, req) => {
    const size = Number(req.query.get('pageSize') || 10); const p = Number(req.query.get('page') || 1);
    let rows = list;
    if (req.query.get('sortDirection') === 'descending') rows = [...list].reverse();
    return { json: { page: p, pageSize: size, sortKey: req.query.get('sortKey') || 'timeleft', sortDirection: req.query.get('sortDirection') || 'ascending', totalRecords: rows.length, records: rows.slice((p - 1) * size, p * size) } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'slow down' } };
    if (req.path === '/api/v3/system/status') return { json: { appName: 'Radarr', instanceName: 'Radarr', version: '5.14.0.9383' } };
    if (req.path === '/api/v3/movie') return { json: movies };
    if (req.path === '/api/v3/history') return page(history, req);
    if (req.path === '/api/v3/queue') return page(queue, req);
    if (req.path === '/api/v3/qualityprofile') return { json: profiles };
    if (req.path === '/api/v3/tag') return { json: tags };
    return { status: 404, json: { message: 'NotFound' } };
  };
  const advance = () => { history.push(hist(102)); movies.push(movie(4)); tags.push({ id: 3, label: 'kids' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createRadarrApi, ORIGIN };
