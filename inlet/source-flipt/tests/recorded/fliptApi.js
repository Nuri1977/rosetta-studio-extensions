'use strict';
// Recorded Flipt REST API (v1) for the tests, written by hand in the shape of
// Flipt's API reference (docs.flipt.io); NOT captured from a real server.
// Every name and number in it is made up.
//
// Client token (Authorization: Bearer <token>) on the server's address. Lists
// take limit and pageToken and answer { <items>, nextPageToken, totalCount },
// with an empty nextPageToken on the last page. Errors are { code, message };
// one 429.

const ORIGIN = 'https://flipt.example.com';
const TOKEN = 'recorded-flipt-token';

const createFliptApi = () => {
  let calls = 0;
  const namespaces = [
    { key: 'default', name: 'Default', description: 'Default namespace', protected: true, createdAt: '2026-01-02T10:00:00Z', updatedAt: '2026-01-02T10:00:00Z' },
    { key: 'mobile', name: 'Mobile', description: '', protected: false, createdAt: '2026-01-03T10:00:00Z', updatedAt: '2026-01-03T10:00:00Z' },
  ];
  const flags = { default: [], mobile: [{ namespaceKey: 'mobile', key: 'dark-mode', name: 'Dark mode', description: '', type: 'BOOLEAN_FLAG_TYPE', enabled: true, variants: [], defaultVariant: null, metadata: {}, createdAt: '2026-01-04T10:00:00Z', updatedAt: '2026-01-04T10:00:00Z' }] };
  const add = (k) => flags.default.push({ namespaceKey: 'default', key: `flag-${k}`, name: `Flag ${k}`, description: '', type: k % 3 ? 'BOOLEAN_FLAG_TYPE' : 'VARIANT_FLAG_TYPE', enabled: k % 5 !== 0, variants: k % 3 ? [] : [{ id: `v-${k}`, key: 'blue', name: 'Blue' }], defaultVariant: null, metadata: {}, createdAt: '2026-01-05T10:00:00Z', updatedAt: '2026-01-06T10:00:00Z' });
  for (let k = 0; k < 205; k += 1) add(k);
  const segments = { default: [{ namespaceKey: 'default', key: 'beta-users', name: 'Beta users', description: '', matchType: 'ALL_MATCH_TYPE', constraints: [{ property: 'plan', operator: 'eq', value: 'beta' }], createdAt: '2026-01-07T10:00:00Z', updatedAt: '2026-01-07T10:00:00Z' }], mobile: [] };
  const page = (list, key, req) => {
    const size = Number(req.query.get('limit') || 25);
    const start = Number(req.query.get('pageToken') || 0);
    return { json: { [key]: list.slice(start, start + size), nextPageToken: start + size < list.length ? String(start + size) : '', totalCount: list.length } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { code: 16, message: 'request was not authenticated', details: [] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 8, message: 'rate limited' } };
    if (req.path === '/api/v1/namespaces') return page(namespaces, 'namespaces', req);
    const m = req.path.match(/^\/api\/v1\/namespaces\/([^/]+)\/(flags|segments)$/);
    if (m) return page((m[2] === 'flags' ? flags : segments)[m[1]] || [], m[2], req);
    return { status: 404, json: { code: 5, message: 'not found' } };
  };
  return { token: TOKEN, handler, advance: () => add(205) };
};

module.exports = { createFliptApi, ORIGIN };
