'use strict';
// Recorded Overseerr API v1 for the tests, written by hand in the shape of
// Overseerr's API documentation (api-docs.overseerr.dev); NOT captured from a
// real server. Every name and ID in it is made up.
//
// X-Api-Key header. Lists page with take and skip and give pageInfo
// { pages, pageSize, results, page }.

const ORIGIN = 'https://requests.example.com';
const KEY = 'overseerr_recorded';

const createOverseerrApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-${String(1 + (k % 28)).padStart(2, '0')}T08:00:00.000Z`;
  const media = (k) => ({ id: k, mediaType: k % 2 ? 'movie' : 'tv', tmdbId: 500 + k, tvdbId: k % 2 ? null : 700 + k, imdbId: null, status: 3 + (k % 3), status4k: 1, mediaAddedAt: k % 3 ? t(k) : null, lastSeasonChange: t(k), createdAt: t(k), updatedAt: t(k) });
  const user = (k) => ({ id: k, email: `user${k}@example.com`, username: null, plexUsername: `plex${k}`, jellyfinUsername: null, displayName: `User ${k}`, userType: 1, permissions: k === 1 ? 2 : 32, avatar: '/a.png', requestCount: k * 2, movieQuotaLimit: null, tvQuotaLimit: null, createdAt: t(k), updatedAt: t(k) });
  const request = (k) => ({ id: k, status: 2, type: k % 2 ? 'movie' : 'tv', is4k: k === 3, serverId: 0, profileId: 4, rootFolder: '/movies', languageProfileId: null, media: media(((k - 1) % 5) + 1), requestedBy: user((k % 3) + 1), modifiedBy: k % 4 ? null : user(1), seasons: k % 2 ? [] : [{ id: k, seasonNumber: 1, status: 2 }], createdAt: t(k), updatedAt: t(k + 1) });
  const requests = Array.from({ length: 101 }, (_, k) => request(k + 1));
  const users = [1, 2, 3].map(user);
  const medias = [1, 2, 3, 4, 5].map(media);
  const issues = [{ id: 1, issueType: 1, status: 1, problemSeason: 0, problemEpisode: 0, media: media(2), createdBy: user(2), modifiedBy: null, comments: [{ id: 1, message: 'No sound' }], createdAt: t(9), updatedAt: t(9) }];
  const page = (list, req) => {
    const take = Number(req.query.get('take') || 20); const skip = Number(req.query.get('skip') || 0);
    return { json: { pageInfo: { pages: Math.ceil(list.length / take), pageSize: take, results: list.length, page: Math.floor(skip / take) + 1 }, results: list.slice(skip, skip + take) } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 403, json: { message: 'You do not have permission to access this endpoint' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'slow down' } };
    if (req.path === '/api/v1/auth/me') return { json: user(1) };
    if (req.path === '/api/v1/request') return page(requests, req);
    if (req.path === '/api/v1/user') return page(users, req);
    if (req.path === '/api/v1/media') return page(medias, req);
    if (req.path === '/api/v1/issue') return page(issues, req);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { requests.push(request(102)); users.push(user(4)); };
  return { handler, key: KEY, advance };
};

module.exports = { createOverseerrApi, ORIGIN };
