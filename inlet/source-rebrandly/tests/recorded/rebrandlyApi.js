'use strict';
// Recorded Rebrandly API for the tests, written by hand in the shape of
// Rebrandly's API reference (developers.rebrandly.com); NOT captured from a
// real account. Every name and address in it is made up.
//
// apikey header, optional workspace header. Lists are bare arrays and take
// limit (25 at most) and last (the id to page after). Errors are
// { code, message }; one 429.

const ORIGIN = 'https://api.rebrandly.com';
const KEY = 'rb_recorded_key';
const HOUR = 3600 * 1000;

const createRebrandlyApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const domains = [{ id: 'd1', fullName: 'rebrand.ly', topLevelDomain: 'ly', level: 2, type: 'service', active: true, status: 'active', https: true, createdAt: iso(T0), updatedAt: iso(T0) }, { id: 'd2', fullName: 'go.example.com', topLevelDomain: 'com', level: 3, type: 'user', active: true, status: 'active', https: true, createdAt: iso(T0), updatedAt: iso(T0) }];
  const link = (k) => ({ id: `l${k}`, title: `Link ${k}`, slashtag: `s${k}`, destination: `https://www.example.com/page/${k}`, shortUrl: `go.example.com/s${k}`, domain: { id: 'd2', ref: '/domains/d2', fullName: 'go.example.com' }, status: 'active', clicks: k * 3, sessions: k, isPublic: false, favourite: k % 9 === 0, lastClickAt: k ? iso(T0 + k * HOUR) : null, createdAt: iso(T0 + k * HOUR), updatedAt: iso(T0 + k * HOUR) });
  const links = Array.from({ length: 60 }, (_, k) => link(59 - k));
  const tags = [{ id: 't1', name: 'promo', color: '#ff0000' }];
  const workspaces = [{ id: 'w1', name: 'Main', avatarUrl: null, links: 60, domains: 2, teammates: 1, createdAt: iso(T0), updatedAt: iso(T0) }];
  const page = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 25), 25);
    const at = q.get('last') ? rows.findIndex((r) => r.id === q.get('last')) + 1 : 0;
    return rows.slice(at, at + limit);
  };
  const handler = (req) => {
    if (req.headers.apikey !== KEY) return { status: 401, json: { code: 'Unauthorized', message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'RateLimitExceeded', message: 'Too many requests' } };
    const q = req.query;
    if (req.path === '/v1/account') return { json: { id: 'u1', username: 'acme', email: 'team@example.com', fullName: 'Acme' } };
    if (req.path === '/v1/links') return { json: page(links, q) };
    if (req.path === '/v1/domains') return { json: page(domains, q) };
    if (req.path === '/v1/tags') return { json: page(tags, q) };
    if (req.path === '/v1/workspaces') return { json: workspaces };
    return { status: 404, json: { code: 'NotFound', message: 'Not found' } };
  };
  return { handler, key: KEY, advance: () => links.unshift(link(60)) };
};

module.exports = { createRebrandlyApi, ORIGIN };
