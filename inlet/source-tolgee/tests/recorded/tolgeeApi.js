'use strict';
// Recorded Tolgee REST API v2 for the tests, written by hand in the shape of
// Tolgee's API documentation; NOT captured from a real server. Every key in it
// is made up.
//
// X-API-Key: <personal access token>. Lists take page (from 0) and size and
// answer { _embedded: { <things>: [...] }, page: { size, totalElements,
// totalPages, number } }, with no _embedded when empty; errors are
// { code, params }.

const ORIGIN = 'https://tolgee.example.org';
const KEY = 'tgpat_recorded_key';

const createTolgeeApi = () => {
  let calls = 0;
  const projects = [1, 2].map((id) => ({ id, name: id === 1 ? 'Web app' : 'Mobile', slug: id === 1 ? 'web-app' : 'mobile', description: null, avatar: null, organizationOwner: { id: 7, name: 'Acme', slug: 'acme' }, baseLanguage: { id: id * 10, tag: 'en', name: 'English' }, organizationRole: 'OWNER', directPermission: null, computedPermission: { type: 'MANAGE' }, icuPlaceholders: true }));
  const langs = { 1: [['en', 'English', true], ['de', 'German', false], ['mk', 'Macedonian', false]], 2: [['en', 'English', true]] };
  const key = (p, k) => ({ id: p * 10000 + k, name: `screen.${k}.title`, namespace: k % 2 ? null : 'common', description: null, custom: null });
  const keys = { 1: Array.from({ length: 230 }, (_, i) => key(1, i + 1)), 2: [key(2, 1)] };
  const tr = (p, k, deState = 'TRANSLATED') => ({ keyId: p * 10000 + k, keyName: `screen.${k}.title`, keyNamespace: k % 2 ? null : 'common', keyDescription: null, keyTags: k % 10 ? [] : [{ id: 3, name: 'release-1' }], screenshotCount: 0, translations: { en: { id: k * 3, text: `Title ${k}`, state: 'REVIEWED', outdated: false, auto: false, commentCount: 0 }, de: { id: k * 3 + 1, text: `Titel ${k}`, state: deState, outdated: false, auto: true, mtProvider: 'GOOGLE', commentCount: 0 } } });
  const translations = { 1: Array.from({ length: 230 }, (_, i) => tr(1, i + 1)), 2: [tr(2, 1)] };
  const tags = { 1: [{ id: 3, name: 'release-1' }], 2: [] };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { code: 'invalid_project_api_key', params: null, message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { code: 'service_unavailable' } };
    const size = Number(req.query.get('size') || 20);
    const page = Number(req.query.get('page') || 0);
    const list = (rows, field) => {
      const out = { page: { size, totalElements: rows.length, totalPages: Math.ceil(rows.length / size), number: page } };
      const slice = rows.slice(page * size, (page + 1) * size);
      if (slice.length) out._embedded = { [field]: slice };
      return { json: out };
    };
    const m = req.path.match(/^\/v2\/projects\/(\d+)\/(languages|keys|translations|tags)$/);
    if (m) {
      const p = m[1];
      if (m[2] === 'languages') return list(langs[p].map(([tag, name, base], i) => ({ id: p * 10 + i, name, tag, originalName: name, flagEmoji: '', base })), 'languages');
      if (m[2] === 'keys') return list(keys[p], 'keys');
      if (m[2] === 'translations') return list(translations[p], 'keys');
      return list(tags[p], 'tags');
    }
    switch (req.path) {
      case '/v2/user': return { json: { id: 1, username: 'ada@example.com', name: 'Ada', emailAwaitingVerification: null } };
      case '/v2/projects': return list(projects, 'projects');
      default: return { status: 404, json: { code: 'resource_not_found' } };
    }
  };
  const advance = () => { translations[1][4] = tr(1, 5, 'REVIEWED'); keys[2].push(key(2, 2)); translations[2].push(tr(2, 2)); tags[2].push({ id: 4, name: 'beta' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createTolgeeApi, ORIGIN };
