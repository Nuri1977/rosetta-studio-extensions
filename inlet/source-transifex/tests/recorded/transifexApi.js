'use strict';
// Recorded Transifex API v3 for the tests, written by hand in the shape of
// Transifex's API reference (developers.transifex.com); NOT captured from a
// real account. Every name and address in it is made up.
//
// Bearer token, JSON:API. Lists are { data: [{ id, type, attributes,
// relationships }], links: { self, next, previous } }, 150 a page, paged by
// links.next (page[cursor]). Errors are { errors: [{ status, code, detail }] }.

const ORIGIN = 'https://rest.api.transifex.com';
const TOKEN = 'tx_recorded';
const HOUR = 3600 * 1000;

const createTransifexApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const orgs = [{ id: 'o:acme', type: 'organizations', attributes: { name: 'Acme', slug: 'acme', private: false, logo_url: null } }];
  const project = (slug) => ({ id: `o:acme:p:${slug}`, type: 'projects', attributes: { slug, name: `Project ${slug}`, type: 'file', tags: ['web'], description: 'Strings', long_description: '', private: true, archived: false, translation_memory_fillup: true, machine_translation_fillup: false, homepage_url: '', repository_url: '', instructions_url: '', license: 'proprietary_permission', datetime_created: iso(T0), datetime_modified: iso(T0 + HOUR), logo_url: null }, relationships: { source_language: { data: { type: 'languages', id: 'l:en' } }, organization: { data: { type: 'organizations', id: 'o:acme' } } } });
  const projects = [project('web'), project('app')];
  const resource = (p, slug) => ({ id: `${p}:r:${slug}`, type: 'resources', attributes: { slug, name: slug, i18n_version: 2, priority: 'normal', accept_translations: true, categories: [], string_count: 120, word_count: 800, datetime_created: iso(T0), datetime_modified: iso(T0) } });
  const resources = { 'o:acme:p:web': [resource('o:acme:p:web', 'main'), resource('o:acme:p:web', 'emails')], 'o:acme:p:app': [resource('o:acme:p:app', 'ui')] };
  const langs = Array.from({ length: 80 }, (_, k) => `x${k}`);
  const stat = (r, l, k) => ({ id: `${r}:l:${l}`, type: 'resource_language_stats', attributes: { total_strings: 120, total_words: 800, translated_strings: 100 - (k % 50), translated_words: 700, untranslated_strings: 20 + (k % 50), untranslated_words: 100, reviewed_strings: 50, reviewed_words: 300, proofread_strings: 0, proofread_words: 0, last_update: iso(T0 + k * HOUR), last_translation_update: iso(T0 + k * HOUR), last_review_update: null, last_proofread_update: null }, relationships: { resource: { data: { type: 'resources', id: r } }, language: { data: { type: 'languages', id: `l:${l}` } } } });
  const statsFor = (p) => resources[p].flatMap((r) => langs.map((l, k) => stat(r.id, l, k)));
  const page = (all, path, req, filter) => {
    const at = Number(req.query.get('page[cursor]') || 0);
    const more = at + 150 < all.length;
    return { json: { data: all.slice(at, at + 150), links: { self: path, next: more ? `${path}?${filter}&page[cursor]=${at + 150}` : null, previous: null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: [{ status: '401', code: 'unauthorized', title: 'Unauthorized', detail: 'Authorization header is invalid' }] } };
    if (!/vnd\.api\+json/.test(req.headers.accept || '')) return { status: 406, json: { errors: [{ status: '406', detail: 'Not acceptable' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: '429', detail: 'Throttled' }] } };
    if (req.path === '/organizations') return page(orgs, req.path, req, '');
    const org = req.query.get('filter[organization]');
    if (req.path === '/projects') return org === 'o:acme' ? page(projects, req.path, req, `filter[organization]=${org}`) : { status: 400, json: { errors: [{ status: '400', detail: 'filter[organization] is required' }] } };
    const p = req.query.get('filter[project]');
    if (!resources[p]) return { status: 400, json: { errors: [{ status: '400', detail: 'filter[project] is required' }] } };
    if (req.path === '/resources') return page(resources[p], req.path, req, `filter[project]=${p}`);
    if (req.path === '/resource_language_stats') return page(statsFor(p), req.path, req, `filter[project]=${p}`);
    return { status: 404, json: { errors: [{ status: '404', detail: 'Not found' }] } };
  };
  const advance = () => { resources['o:acme:p:app'].push(resource('o:acme:p:app', 'help')); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createTransifexApi, ORIGIN };
