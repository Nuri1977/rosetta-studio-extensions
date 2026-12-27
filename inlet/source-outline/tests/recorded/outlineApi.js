'use strict';
// Recorded Outline API for the tests, written by hand in the shape of Outline's
// API documentation (www.getoutline.com/developers); NOT captured from a real
// workspace. Every name and ID in it is made up.
//
// Bearer API key. Every method is a POST with a JSON body; lists page with
// offset and limit and answer { data, pagination }. Errors are
// { ok: false, error, message }.

const ORIGIN = 'https://app.getoutline.com';
const KEY = 'ol_api_recorded';

const createOutlineApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00.000Z`;
  const doc = (k) => ({ id: `doc-${k}`, urlId: `u${k}`, title: `Page ${k}`, text: `# Page ${k}\n\nHello.`, icon: null, collectionId: k % 2 ? 'col-1' : 'col-2', parentDocumentId: k > 1 && k % 10 === 0 ? 'doc-1' : null, createdBy: { id: 'user-1', name: 'Owner' }, updatedBy: { id: 'user-2', name: 'Dev' }, revision: k, template: false, fullWidth: false, url: `/doc/page-${k}-u${k}`, publishedAt: t(1 + (k % 25)), archivedAt: null, deletedAt: null, createdAt: t(1 + (k % 25)), updatedAt: t(2 + (k % 25)) });
  const docs = Array.from({ length: 101 }, (_, k) => doc(k + 1));
  const collections = [1, 2].map((k) => ({ id: `col-${k}`, urlId: `c${k}`, name: k === 1 ? 'Engineering' : 'Handbook', description: '', color: '#4E5C6E', icon: 'collection', index: `a${k}`, permission: 'read_write', sharing: true, sort: { field: 'index', direction: 'asc' }, createdAt: t(1), updatedAt: t(1), archivedAt: null, deletedAt: null }));
  const users = [{ id: 'user-1', name: 'Owner', email: 'owner@example.com', role: 'admin', isSuspended: false, language: 'en_US', timezone: 'Europe/Skopje', avatarUrl: null, lastActiveAt: t(9), createdAt: t(1), updatedAt: t(9) }, { id: 'user-2', name: 'Dev', email: 'dev@example.com', role: 'member', isSuspended: false, language: 'en_US', timezone: 'UTC', avatarUrl: null, lastActiveAt: t(8), createdAt: t(2), updatedAt: t(8) }];
  const groups = [{ id: 'grp-1', name: 'Engineers', memberCount: 2, createdAt: t(3), updatedAt: t(3) }];
  const shares = [{ id: 'sh-1', documentTitle: 'Page 1', documentUrl: '/doc/page-1-u1', url: 'https://app.getoutline.com/s/sh-1', published: true, includeChildDocuments: false, createdBy: { id: 'user-1', name: 'Owner' }, createdAt: t(4), updatedAt: t(4), lastAccessedAt: t(7) }];
  const page = (list, body) => {
    const lim = Number(body.limit || 25); const off = Number(body.offset || 0);
    return { ok: true, status: 200, data: list.slice(off, off + lim), pagination: { offset: off, limit: lim, nextPath: `/api/x?limit=${lim}&offset=${off + lim}` } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { ok: false, error: 'authentication_required', status: 401, message: 'Authentication error' } };
    if (req.method !== 'POST') return { status: 405, json: { ok: false, error: 'method_not_allowed', message: 'Use POST' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { ok: false, error: 'rate_limit_exceeded', message: 'Rate limit exceeded' } };
    const body = req.body || {};
    if (req.path === '/api/auth.info') return { json: { ok: true, data: { user: users[0], team: { id: 'team-1', name: 'Acme' } } } };
    if (req.path === '/api/documents.list') return { json: page(docs, body) };
    if (req.path === '/api/collections.list') return { json: page(collections, body) };
    if (req.path === '/api/users.list') return { json: page(users, body) };
    if (req.path === '/api/shares.list') return { json: page(shares, body) };
    if (req.path === '/api/groups.list') { const p = page(groups, body); return { json: { ...p, data: { groups: p.data, groupMemberships: [] } } }; }
    return { status: 404, json: { ok: false, error: 'not_found', message: 'Resource not found' } };
  };
  const advance = () => { docs.push(doc(102)); users.push({ ...users[1], id: 'user-3', name: 'New', email: 'new@example.com' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createOutlineApi, ORIGIN };
