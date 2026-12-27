'use strict';
// Recorded Lidarr API v1 for the tests, written by hand in the shape of
// Lidarr's API documentation (lidarr.audio/docs/api); NOT captured from a real
// server. Every title and ID in it is made up.
//
// X-Api-Key header. History and queue page with page and pageSize and give
// totalRecords; the other lists come whole as plain arrays.

const ORIGIN = 'https://lidarr.example.com';
const KEY = 'lidarr_recorded';

const createLidarrApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01T${String(8 + Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00Z`;
  const artist = (k) => ({ id: k, artistName: `Band ${k}`, sortName: `band ${k}`, foreignArtistId: `aaaa000${k}-0000-0000-0000-000000000000`, status: k === 2 ? 'ended' : 'continuing', ended: k === 2, artistType: 'Group', disambiguation: '', overview: 'Made up.', monitored: true, monitorNewItems: 'all', qualityProfileId: 1, metadataProfileId: 1, path: `/music/Band ${k}`, rootFolderPath: '/music', genres: ['Rock'], tags: [1], statistics: { albumCount: 1, trackCount: 10, sizeOnDisk: 500 }, ratings: { votes: 3, value: 8 }, added: '2026-09-01T10:00:00Z' });
  const artists = [1, 2, 3].map(artist);
  const album = (k) => ({ id: 10 + k, artistId: k, title: `Album ${k}`, disambiguation: '', foreignAlbumId: `bbbb000${k}-0000-0000-0000-000000000000`, albumType: 'Album', secondaryTypes: [], monitored: k !== 3, anyReleaseOk: true, profileId: 1, duration: 2400000 + k, mediumCount: 1, releaseDate: '2019-03-01T00:00:00Z', genres: ['Rock'], statistics: { trackCount: 10, trackFileCount: k === 1 ? 10 : 0 }, ratings: { votes: 1, value: 7 } });
  const albums = [1, 2, 3].map(album);
  const hist = (k) => ({ id: k, artistId: 1, albumId: 11, trackId: 5, sourceTitle: `Band 1 - Album 1 (${k}) FLAC`, quality: { quality: { id: 6, name: 'FLAC' } }, customFormats: [], customFormatScore: 0, qualityCutoffNotMet: false, date: t(k), downloadId: `D${k}`, eventType: k % 2 ? 'grabbed' : 'downloadFolderImported', data: { indexer: 'Example' } });
  const history = Array.from({ length: 101 }, (_, k) => hist(k + 1));
  const queue = [{ id: 501, artistId: 3, albumId: 13, title: 'Band 3 - Album 3 FLAC', status: 'downloading', trackedDownloadStatus: 'ok', trackedDownloadState: 'downloading', protocol: 'torrent', downloadClient: 'qBittorrent', indexer: 'Example', size: 1000, sizeleft: 400, timeleft: '00:10:00', estimatedCompletionTime: '2026-10-02T09:00:00Z', added: '2026-10-02T08:00:00Z', quality: { quality: { name: 'FLAC' } } }];
  const profiles = [{ id: 1, name: 'Lossless', upgradeAllowed: true, cutoff: 7, items: [{ allowed: true }], minFormatScore: 0, cutoffFormatScore: 0, formatItems: [] }];
  const tags = [{ id: 1, label: 'family' }, { id: 2, label: 'vinyl' }];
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
    if (req.path === '/api/v1/system/status') return { json: { appName: 'Lidarr', instanceName: 'Lidarr', version: '2.8.2.4493' } };
    if (req.path === '/api/v1/artist') return { json: artists };
    if (req.path === '/api/v1/album') return { json: albums };
    if (req.path === '/api/v1/history') return page(history, req);
    if (req.path === '/api/v1/queue') return page(queue, req);
    if (req.path === '/api/v1/qualityprofile') return { json: profiles };
    if (req.path === '/api/v1/tag') return { json: tags };
    return { status: 404, json: { message: 'NotFound' } };
  };
  const advance = () => { history.push(hist(102)); artists.push(artist(4)); albums.push(album(4)); tags.push({ id: 3, label: 'kids' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createLidarrApi, ORIGIN };
