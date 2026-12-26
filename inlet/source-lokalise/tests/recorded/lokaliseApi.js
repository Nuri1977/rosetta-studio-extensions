'use strict';
// Recorded Lokalise API for the tests, written by hand in the shape of
// Lokalise's API documentation (developers.lokalise.com); NOT captured from a
// real account. Every name and address in it is made up.
//
// X-Api-Token header. Lists are wrapped ({ projects: [...] }, { project_id,
// keys: [...] }) and take page and limit. Errors are { error: { message,
// code } }; one 429.

const ORIGIN = 'https://api.lokalise.com';
const TOKEN = 'lok-recorded-token';
const DAY = 24 * 3600;

const createLokaliseApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 60 * DAY;
  const ids = ['1111.aaaa', '2222.bbbb'];
  const project = (id, k) => ({ project_id: id, project_type: 'localization_files', name: `App ${k}`, description: '', created_at: '2026-10-01 10:00:00 (Etc/UTC)', created_at_timestamp: T0 + k * DAY, created_by: 7, created_by_email: 'owner@example.com', team_id: 42, base_language_id: 640, base_language_iso: 'en', settings: { per_platform_key_names: false }, statistics: { progress_total: 80 + k, keys_total: 10 } });
  const projects = ids.map(project);
  const key = (k) => ({ key_id: 1000 + k, created_at: 'x', created_at_timestamp: T0 + k, key_name: { ios: `key_${k}`, android: `key_${k}`, web: `key.${k}`, other: `key_${k}` }, filenames: { web: 'en.json' }, description: k === 0 ? 'Greeting' : '', platforms: ['web'], tags: k % 2 ? ['checkout'] : [], comments: [], screenshots: [], translations: [], is_plural: k === 5, plural_name: '', is_hidden: false, is_archived: k === 9, context: '', base_words: 2, char_limit: 0, custom_attributes: '', modified_at: 'x', modified_at_timestamp: T0 + DAY + k, translations_modified_at: 'x', translations_modified_at_timestamp: T0 + DAY + k });
  const keys = { [ids[0]]: Array.from({ length: 150 }, (_, k) => key(k)), [ids[1]]: [key(500), key(501), key(502)] };
  const contributors = { [ids[0]]: [{ user_id: 7, email: 'owner@example.com', fullname: 'Owner', created_at: 'x', created_at_timestamp: T0, is_admin: true, is_reviewer: true, languages: [{ lang_id: 640, lang_iso: 'en', lang_name: 'English', is_writable: 1 }], admin_rights: ['upload', 'download'] }, { user_id: 8, email: 'translator@example.com', fullname: 'Translator', created_at: 'x', created_at_timestamp: T0 + DAY, is_admin: false, is_reviewer: false, languages: [], admin_rights: [] }], [ids[1]]: [] };
  const task = (k) => ({ task_id: 300 + k, title: `Translate release ${k}`, can_be_parent: true, task_type: 'translation', parent_task_id: null, closing_tags: [], description: '', status: k === 1 ? 'completed' : 'in progress', progress: k === 1 ? 100 : 40, due_date: null, due_date_timestamp: null, keys_count: 12, words_count: 80, created_at: 'x', created_at_timestamp: T0 + k * DAY, created_by: 7, created_by_email: 'owner@example.com', languages: [{ language_iso: 'de' }], completed_at: k === 1 ? 'x' : null, completed_at_timestamp: k === 1 ? T0 + 3 * DAY : null });
  const tasks = { [ids[0]]: [task(1), task(2)], [ids[1]]: [] };
  const lang = (id, iso, name) => ({ lang_id: id, lang_iso: iso, lang_name: name, is_rtl: iso === 'ar', plural_forms: ['one', 'other'] });
  const languages = { [ids[0]]: [lang(640, 'en', 'English'), lang(597, 'de', 'German'), lang(32, 'ar', 'Arabic')], [ids[1]]: [lang(640, 'en', 'English')] };
  const page = (list, q) => { const limit = Number(q.get('limit') || 100); const p = Number(q.get('page') || 1); return list.slice((p - 1) * limit, p * limit); };
  const handler = (req) => {
    if (req.headers['x-api-token'] !== TOKEN) return { status: 401, json: { error: { message: 'Invalid `X-Api-Token` header', code: 401 } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { message: 'Too many requests', code: 429 } } };
    if (req.path === '/api2/projects') return { json: { projects: page(projects, req.query) } };
    const m = req.path.match(/^\/api2\/projects\/([\w.]+)\/(keys|contributors|tasks|languages)$/);
    if (m) {
      const all = { keys, contributors, tasks, languages }[m[2]][m[1]];
      if (!all) return { status: 404, json: { error: { message: 'Not Found', code: 404 } } };
      return { json: { project_id: m[1], [m[2]]: page(all, req.query) } };
    }
    return { status: 404, json: { error: { message: 'Not Found', code: 404 } } };
  };
  return { handler, token: TOKEN, advance: () => tasks[ids[1]].push(task(9)) };
};

module.exports = { createLokaliseApi, ORIGIN };
