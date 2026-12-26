'use strict';
// Recorded Weblate REST API for the tests, written by hand in the shape of
// Weblate's API documentation (docs.weblate.org/en/latest/api.html); NOT
// captured from a real server. Every name and address in it is made up.
//
// Authorization: Token header. Lists are { count, next, previous, results },
// 50 a page, paged by the next link. Errors carry { detail }; one 429.

const ORIGIN = 'https://weblate.example.org';
const TOKEN = 'wlu_recorded';
const HOUR = 3600 * 1000;

const createWeblateApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const en = { code: 'en', direction: 'ltr', name: 'English' };
  const project = { name: 'Hello', slug: 'hello', web: 'https://hello.example.org/', source_language: en, url: `${ORIGIN}/api/projects/hello/`, web_url: `${ORIGIN}/projects/hello/` };
  const component = (slug) => ({ branch: 'main', file_format: 'po', filemask: 'po/*.po', git_export: '', license: 'MIT', name: slug, new_base: '', project, repo: 'https://git.example.org/hello.git', slug, template: '', vcs: 'git', source_language: en, priority: 100, restricted: false, locked: false, url: `${ORIGIN}/api/components/hello/${slug}/`, web_url: `${ORIGIN}/projects/hello/${slug}/` });
  const components = [component('app'), component('docs')];
  const langs = ['cs', 'de', 'mk', 'sq', 'fr', 'it', 'es', 'pt', 'nl', 'pl', 'sv', 'fi', 'tr', 'el', 'bg', 'sr', 'hr', 'sl', 'ro', 'hu', 'uk', 'ru', 'ja', 'ko', 'zh_Hans', 'ar', 'he', 'hi'];
  const translations = components.flatMap((c) => langs.map((l, k) => ({ component: c, failing_checks: k % 3, filename: `po/${l}.po`, fuzzy: 0, have_comment: 0, have_suggestion: 1, is_template: false, is_source: false, language: { code: l }, language_code: l, last_author: 'Weblate Admin', last_change: iso(T0 + k * HOUR).replace('Z', ''), revision: `rev${k}`, total: 40, total_words: 150, translated: 40 - k, translated_percent: Math.round(((40 - k) / 40) * 1000) / 10, translated_words: 150 - k, url: `${ORIGIN}/api/translations/hello/${c.slug}/${l}/`, web_url: '' })));
  const change = (id, k) => ({ id, timestamp: iso(T0 + k * HOUR), action: 5, action_name: 'Translation changed', target: `Text ${id}`, old: '', user: `${ORIGIN}/api/users/admin/`, author: `${ORIGIN}/api/users/admin/`, unit: `${ORIGIN}/api/units/${id}/`, translation: `${ORIGIN}/api/translations/hello/app/cs/`, component: `${ORIGIN}/api/components/hello/app/`, details: {}, url: `${ORIGIN}/api/changes/${id}/` });
  const changes = Array.from({ length: 80 }, (_, k) => change(k + 1, k + 1));
  const page = (all, path, req) => {
    const p = Number(req.query.get('page') || 1);
    const rest = new URLSearchParams(req.query); rest.set('page', String(p + 1));
    return { json: { count: all.length, next: p * 50 < all.length ? `${ORIGIN}${path}?${rest}` : null, previous: null, results: all.slice((p - 1) * 50, p * 50) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/api/projects/') return page([project], req.path, req);
    if (req.path === '/api/components/') return page(components, req.path, req);
    if (req.path === '/api/translations/') return page(translations, req.path, req);
    if (req.path === '/api/changes/') {
      const after = req.query.get('timestamp_after');
      return page(after ? changes.filter((c) => Date.parse(c.timestamp) >= Date.parse(after)) : changes, req.path, req);
    }
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { changes.push(change(81, 0)); changes[80].timestamp = iso(Date.now()); translations[0] = { ...translations[0], translated: 40, translated_percent: 100 }; };
  return { handler, token: TOKEN, advance };
};

module.exports = { createWeblateApi, ORIGIN };
