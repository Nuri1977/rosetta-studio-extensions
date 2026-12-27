'use strict';
// Recorded Sonarr API v3 for the tests, written by hand in the shape of
// Sonarr's API documentation (sonarr.tv/docs/api); NOT captured from a real
// server. Every title and ID in it is made up.
//
// X-Api-Key header. History and queue page with page and pageSize and give
// totalRecords; the other lists come whole as plain arrays.

const ORIGIN = 'https://sonarr.example.com';
const KEY = 'sonarr_recorded';

const createSonarrApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01T${String(8 + Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00Z`;
  const show = (k) => ({ id: k, title: `Show ${k}`, sortTitle: `show ${k}`, status: k === 2 ? 'ended' : 'continuing', ended: k === 2, overview: 'Made up.', network: 'Net', airTime: '21:00', year: 2010 + k, firstAired: '2010-01-05T00:00:00Z', lastAired: null, seriesType: 'standard', runtime: 45, tvdbId: 2000 + k, tvMazeId: 300 + k, tmdbId: 400 + k, imdbId: `tt100${k}`, monitored: true, seasonFolder: true, qualityProfileId: 1, path: `/tv/Show ${k}`, rootFolderPath: '/tv', certification: 'TV-14', genres: ['Drama'], tags: [1], seasons: [{ seasonNumber: 1, monitored: true }], statistics: { seasonCount: 1, episodeCount: 2, sizeOnDisk: 1000 }, ratings: { votes: 5, value: 8 }, added: '2026-09-01T10:00:00Z' });
  const series = [1, 2, 3].map(show);
  const ep = (s, e) => ({ id: s * 100 + e, seriesId: s, tvdbId: 9000 + s * 100 + e, episodeFileId: e === 1 ? 70 + s : 0, seasonNumber: 1, episodeNumber: e, absoluteEpisodeNumber: e, title: `Episode ${e}`, airDate: '2010-01-05', airDateUtc: '2010-01-06T02:00:00Z', runtime: 45, overview: 'Made up.', hasFile: e === 1, monitored: true, finaleType: e === 2 ? 'season' : null });
  const hist = (k) => ({ id: k, episodeId: 101, seriesId: 1, sourceTitle: `Show.1.S01E01.${k}.1080p`, languages: [{ id: 1, name: 'English' }], quality: { quality: { id: 7, name: 'Bluray-1080p' } }, customFormats: [], customFormatScore: 0, qualityCutoffNotMet: false, date: t(k), downloadId: `D${k}`, eventType: k % 2 ? 'grabbed' : 'downloadFolderImported', data: { indexer: 'Example' } });
  const history = Array.from({ length: 101 }, (_, k) => hist(k + 1));
  const queue = [{ id: 501, seriesId: 3, episodeId: 302, seasonNumber: 1, title: 'Show.3.S01E02.2160p', status: 'downloading', trackedDownloadStatus: 'ok', trackedDownloadState: 'downloading', protocol: 'torrent', downloadClient: 'qBittorrent', indexer: 'Example', size: 1000, sizeleft: 400, timeleft: '00:10:00', estimatedCompletionTime: '2026-10-02T09:00:00Z', added: '2026-10-02T08:00:00Z', quality: { quality: { name: 'Bluray-2160p' } } }];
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
    if (req.path === '/api/v3/system/status') return { json: { appName: 'Sonarr', instanceName: 'Sonarr', version: '4.0.10.2544' } };
    if (req.path === '/api/v3/series') return { json: series };
    if (req.path === '/api/v3/episode') { const id = Number(req.query.get('seriesId')); return series.some((x) => x.id === id) ? { json: [ep(id, 1), ep(id, 2)] } : { status: 400, json: { message: 'seriesId is required' } }; }
    if (req.path === '/api/v3/history') return page(history, req);
    if (req.path === '/api/v3/queue') return page(queue, req);
    if (req.path === '/api/v3/qualityprofile') return { json: profiles };
    if (req.path === '/api/v3/tag') return { json: tags };
    return { status: 404, json: { message: 'NotFound' } };
  };
  const advance = () => { history.push(hist(102)); series.push(show(4)); tags.push({ id: 3, label: 'kids' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createSonarrApi, ORIGIN };
