'use strict';
// Recorded Prowlarr API v1 for the tests, written by hand in the shape of
// Prowlarr's API documentation (prowlarr.com/docs/api); NOT captured from a
// real server. Every name and ID in it is made up.
//
// X-Api-Key header. History pages with page and pageSize and gives
// totalRecords; the other lists come whole as plain arrays.

const ORIGIN = 'https://prowlarr.example.com';
const KEY = 'prowlarr_recorded';

const createProwlarrApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01T${String(8 + Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00Z`;
  const indexer = (k) => ({ id: k, name: `Indexer ${k}`, definitionName: `indexer${k}`, implementation: 'Cardigann', protocol: k === 2 ? 'usenet' : 'torrent', privacy: 'public', enable: true, redirect: false, priority: 25, appProfileId: 1, language: 'en-US', description: 'Made up.', encoding: 'UTF-8', supportsRss: true, supportsSearch: true, capabilities: { categories: [{ id: 2000, name: 'Movies' }] }, indexerUrls: [`https://indexer${k}.example.org/`], tags: [1], added: '2026-09-01T10:00:00Z' });
  const indexers = [1, 2].map(indexer);
  const hist = (k) => ({ id: k, indexerId: (k % 2) + 1, date: t(k), downloadId: k % 3 ? null : `D${k}`, eventType: k % 3 ? 'indexerQuery' : 'releaseGrabbed', successful: k !== 5, data: { query: `film ${k}`, source: 'Radarr', elapsedTime: String(100 + k) } });
  const history = Array.from({ length: 101 }, (_, k) => hist(k + 1));
  const apps = [{ id: 1, name: 'Radarr', implementation: 'Radarr', implementationName: 'Radarr', syncLevel: 'fullSync', configContract: 'RadarrSettings', fields: [{ name: 'apiKey', value: 'hidden' }], tags: [] }];
  const clients = [{ id: 1, name: 'qBittorrent', implementation: 'QBittorrent', implementationName: 'qBittorrent', protocol: 'torrent', enable: true, priority: 1, configContract: 'QBittorrentSettings', categories: [], tags: [] }];
  const tags = [{ id: 1, label: 'movies' }, { id: 2, label: 'tv' }];
  const page = (list, req) => {
    const size = Number(req.query.get('pageSize') || 10); const p = Number(req.query.get('page') || 1);
    const rows = req.query.get('sortDirection') === 'descending' ? [...list].reverse() : list;
    return { json: { page: p, pageSize: size, sortKey: req.query.get('sortKey') || 'date', sortDirection: req.query.get('sortDirection') || 'descending', totalRecords: rows.length, records: rows.slice((p - 1) * size, p * size) } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'slow down' } };
    if (req.path === '/api/v1/system/status') return { json: { appName: 'Prowlarr', instanceName: 'Prowlarr', version: '1.28.2.4885' } };
    if (req.path === '/api/v1/indexer') return { json: indexers };
    if (req.path === '/api/v1/history') return page(history, req);
    if (req.path === '/api/v1/applications') return { json: apps };
    if (req.path === '/api/v1/downloadclient') return { json: clients };
    if (req.path === '/api/v1/tag') return { json: tags };
    return { status: 404, json: { message: 'NotFound' } };
  };
  const advance = () => { history.push(hist(102)); indexers.push(indexer(3)); tags.push({ id: 3, label: 'music' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createProwlarrApi, ORIGIN };
