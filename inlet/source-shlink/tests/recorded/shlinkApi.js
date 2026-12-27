'use strict';
// Recorded Shlink REST API (v3) for the tests, written by hand in the shape of
// Shlink's API documentation (api-spec.shlink.io); NOT captured from a real
// server. Every link and visit in it is made up.
//
// X-Api-Key on <server>/rest/v3. Lists take page and itemsPerPage and answer
// { <name>: { data, pagination: { currentPage, pagesCount, itemsPerPage,
// itemsInCurrentPage, totalItems } } }. /short-urls/<code>/visits takes
// startDate and domain. Errors are problem details { type, title, detail,
// status }; one 429.

const ORIGIN = 'https://s.example.com';
const KEY = 'shlink_recorded_key';
const HOUR = 3600000;

const createShlinkApi = () => {
  let calls = 0;
  const urls = [];
  const addUrl = (k, domain = null) => urls.push({ shortCode: `c${k}`, shortUrl: `https://${domain || 's.example.com'}/c${k}`, longUrl: `https://www.example.org/page/${k}`, dateCreated: '2026-02-01T10:00:00+00:00', tags: k % 2 ? ['promo'] : [], meta: { validSince: null, validUntil: null, maxVisits: k === 0 ? 100 : null }, domain, title: `Page ${k}`, crawlable: false, forwardQuery: true, visitsSummary: { total: 0, nonBots: 0, bots: 0 } });
  for (let k = 0; k < 110; k += 1) addUrl(k);
  addUrl(200, 'go.example.com');
  const visits = {};
  const base = Date.parse('2026-06-01T00:00:00Z');
  const addVisit = (code, t, bot = false) => {
    (visits[code] = visits[code] || []).push({ referer: 'https://news.example.com', date: new Date(t).toISOString().replace('.000Z', '+00:00'), userAgent: 'Mozilla/5.0', visitLocation: { countryCode: 'MK', countryName: 'North Macedonia', regionName: 'Skopje', cityName: 'Skopje', latitude: 42, longitude: 21.43, timezone: 'Europe/Skopje', isEmpty: false }, potentialBot: bot, visitedUrl: `https://s.example.com/${code}`, redirectUrl: 'https://www.example.org/page' });
    const u = urls.find((x) => x.shortCode === code);
    u.visitsSummary.total += 1;
    u.visitsSummary[bot ? 'bots' : 'nonBots'] += 1;
  };
  for (let k = 0; k < 130; k += 1) addVisit('c1', base + k * HOUR, k % 10 === 0);
  addVisit('c2', base);
  addVisit('c200', base + HOUR);
  const page = (req, key, all) => {
    const size = Number(req.query.get('itemsPerPage') || 10);
    const n = Number(req.query.get('page') || 1);
    const data = all.slice((n - 1) * size, n * size);
    return { json: { [key]: { data, pagination: { currentPage: n, pagesCount: Math.max(1, Math.ceil(all.length / size)), itemsPerPage: size, itemsInCurrentPage: data.length, totalItems: all.length } } } };
  };
  const problem = (status, title, detail) => ({ status, headers: { 'content-type': 'application/problem+json' }, json: { type: `https://shlink.io/api/error/${title.toLowerCase().replace(/ /g, '-')}`, title, detail, status } });
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return problem(401, 'Invalid API key', 'Provided API key does not exist or is invalid.');
    calls += 1;
    if (calls === 3) return problem(429, 'Too many requests', 'Slow down.');
    if (req.path === '/rest/v3/short-urls') return page(req, 'shortUrls', urls);
    if (req.path === '/rest/v3/tags/stats') return page(req, 'tags', [{ tag: 'promo', shortUrlsCount: 55, visitsSummary: { total: 131, nonBots: 117, bots: 14 } }]);
    if (req.path === '/rest/v3/domains') return { json: { domains: { data: [{ domain: 's.example.com', isDefault: true, redirects: { baseUrlRedirect: null } }, { domain: 'go.example.com', isDefault: false, redirects: {} }], defaultRedirects: {} } } };
    const m = req.path.match(/^\/rest\/v3\/short-urls\/([^/]+)\/visits$/);
    if (m) {
      const u = urls.find((x) => x.shortCode === m[1] && (x.domain || '') === (req.query.get('domain') || ''));
      if (!u) return problem(404, 'Short URL not found', `No URL found with short code "${m[1]}"`);
      const from = Date.parse(req.query.get('startDate') || '1970-01-01');
      return page(req, 'visits', (visits[m[1]] || []).filter((v) => Date.parse(v.date) >= from).reverse());
    }
    return problem(404, 'Not found', 'Not found');
  };
  // Two new visits on c1.
  return { handler, advance: () => { addVisit('c1', Date.parse('2026-12-20T10:00:00Z')); addVisit('c1', Date.parse('2026-12-20T11:00:00Z')); } };
};

module.exports = { createShlinkApi, ORIGIN, KEY };
