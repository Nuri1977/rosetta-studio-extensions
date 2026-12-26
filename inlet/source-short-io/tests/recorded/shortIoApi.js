'use strict';
// Recorded Short.io API for the tests, written by hand in the shape of
// Short.io's API reference (developers.short.io); NOT captured from a real
// account. Every name and number in it is made up.
//
// Secret key in the authorization header (no scheme) on https://api.short.io.
// GET /api/domains answers a list; GET /api/links?domain_id= answers
// { count, links, nextPageToken } with up to limit (150) links. Errors are
// { error, message }; one 429.

const ORIGIN = 'https://api.short.io';
const KEY = 'sk_recorded_shortio';

const createShortIoApi = () => {
  let calls = 0;
  const domains = [
    { id: 410001, hostname: 'go.example.com', state: 'configured', linkType: 'random', cloaking: false, hideReferer: false, httpsLinks: true, TeamId: 77, createdAt: '2026-01-02T10:00:00.000Z', updatedAt: '2026-01-02T10:00:00.000Z' },
    { id: 410002, hostname: 'ex.link', state: 'configured', linkType: 'increment', cloaking: true, hideReferer: true, httpsLinks: true, TeamId: 77, createdAt: '2026-01-03T10:00:00.000Z', updatedAt: '2026-01-04T10:00:00.000Z' },
  ];
  const links = { 410001: [], 410002: [] };
  const add = (d, k) => links[d].push({ idString: `lnk_${d}_${k}`, id: d * 1000 + k, DomainId: d, OwnerId: 9001, originalURL: `https://shop.example.com/p/${k}`, path: `p${k}`, shortURL: `https://${domains.find((x) => x.id === d).hostname}/p${k}`, secureShortURL: `https://${domains.find((x) => x.id === d).hostname}/p${k}`, title: `Product ${k}`, archived: k % 10 === 0, cloaking: false, tags: k % 3 ? ['spring'] : [], createdAt: '2026-01-05T10:00:00.000Z', updatedAt: '2026-01-06T10:00:00.000Z' });
  for (let k = 0; k < 320; k += 1) add(410001, k);
  for (let k = 0; k < 4; k += 1) add(410002, k);
  const handler = (req) => {
    if (req.headers.authorization !== KEY) return { status: 401, json: { error: 'Unauthorized', message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too Many Requests', message: 'Slow down' } };
    if (req.path === '/api/domains') return { json: domains };
    if (req.path === '/api/links') {
      const list = links[req.query.get('domain_id')] || [];
      const size = Number(req.query.get('limit') || 150);
      const start = Number(req.query.get('pageToken') || 0);
      const next = start + size < list.length ? String(start + size) : undefined;
      return { json: { count: list.length, links: list.slice(start, start + size), ...(next ? { nextPageToken: next } : {}) } };
    }
    return { status: 404, json: { error: 'Not Found', message: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => add(410002, 4) };
};

module.exports = { createShortIoApi, ORIGIN };
