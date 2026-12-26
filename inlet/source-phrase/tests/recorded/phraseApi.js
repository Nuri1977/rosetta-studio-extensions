'use strict';
// Recorded Phrase Strings API v2 for the tests, written by hand in the shape
// of Phrase's API documentation (developers.phrase.com/api); NOT captured
// from a real account. Every name and address in it is made up.
//
// Authorization: token <access token>. Lists are bare arrays and take page and
// per_page (100 at most). Errors are { message }; one 429.

const ORIGIN = 'https://api.phrase.com';
const TOKEN = 'phrase-recorded-token';
const HOUR = 3600 * 1000;

const createPhraseApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const project = (id) => ({ id, name: `App ${id}`, slug: `app-${id}`, main_format: 'json', project_image_url: null, account: { id: 'acc1', name: 'Example', slug: 'example', company: 'Example Inc' }, space: { id: 'sp1', name: 'Mobile' }, point_of_contact: null, created_at: iso(T0), updated_at: iso(T0 + HOUR) });
  const projects = [project('pA'), project('pB')];
  const locale = (id, code, main) => ({ id, name: code, code, default: main, main, rtl: false, plural_forms: ['one', 'other'], source_locale: main ? null : { id: 'en1', name: 'en', code: 'en' }, fallback_locale: null, created_at: iso(T0), updated_at: iso(T0) });
  const locales = { pA: [locale('en1', 'en', true), locale('de1', 'de', false)], pB: [locale('en2', 'en', true)] };
  const key = (k) => ({ id: `k${k}`, name: `home.title.${k}`, description: '', name_hash: `h${k}`, plural: k === 3, tags: k % 2 ? ['web'] : [], data_type: 'string', created_at: iso(T0), updated_at: iso(T0 + k * 1000) });
  const keys = { pA: Array.from({ length: 120 }, (_, k) => key(k)), pB: [key(500)] };
  const tr = (k, loc) => ({ id: `t${k}${loc.code}`, content: `Text ${k} ${loc.code}`, unverified: loc.code === 'de' && k === 1, excluded: false, plural_suffix: '', key: { id: `k${k}`, name: `home.title.${k}`, plural: false }, locale: { id: loc.id, name: loc.code, code: loc.code }, placeholders: [], state: 'translated', created_at: iso(T0), updated_at: iso(T0 + k * 1000) });
  const translations = { pA: [0, 1, 2].flatMap((k) => locales.pA.map((l) => tr(k, l))), pB: [] };
  const job = (id) => ({ id, name: `Release ${id}`, briefing: '', project: { id: 'pA', name: 'App pA' }, branch: { name: 'main' }, state: 'in_progress', ticket_url: null, due_date: null, created_at: iso(T0), updated_at: iso(T0 + HOUR) });
  const jobs = { pA: [job('j1')], pB: [] };
  const page = (list, q) => { const per = Number(q.get('per_page') || 25); const p = Number(q.get('page') || 1); return list.slice((p - 1) * per, p * per); };
  const handler = (req) => {
    if (req.headers.authorization !== `token ${TOKEN}`) return { status: 401, json: { message: 'Unauthorized', documentation_url: 'https://developers.phrase.com/api/' } };
    if (!req.headers['user-agent']) return { status: 400, json: { message: 'A User-Agent header is required' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limit exceeded' } };
    if (req.path === '/v2/user') return { json: { id: 'u1', username: 'owner', name: 'Owner', email: 'owner@example.com' } };
    if (req.path === '/v2/projects') return { json: page(projects, req.query) };
    const m = req.path.match(/^\/v2\/projects\/(\w+)\/(locales|keys|translations|jobs)$/);
    if (m) return { json: page({ locales, keys, translations, jobs }[m[2]][m[1]] || [], req.query) };
    return { status: 404, json: { message: 'Not Found' } };
  };
  return { handler, token: TOKEN, advance: () => jobs.pB.push(job('j2')) };
};

module.exports = { createPhraseApi, ORIGIN };
