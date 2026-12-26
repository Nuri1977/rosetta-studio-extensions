'use strict';
// Recorded Crowdin API v2 for the tests, written by hand in the shape of
// Crowdin's API documentation (support.crowdin.com/developer/api/v2); NOT
// captured from a real account. Every name and address in it is made up.
//
// Bearer token. Lists are { data: [{ data: {...} }], pagination: { offset,
// limit } } and take offset and limit (500 at most). Errors are { error:
// { code, message } }; one 429.

const ORIGIN = 'https://api.crowdin.com';
const TOKEN = 'crowdin-recorded-token';
const HOUR = 3600 * 1000;

const createCrowdinApi = () => {
  let calls = 0;
  const T0 = Date.now() - 40 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');
  const project = (id) => ({ id, userId: 9, sourceLanguageId: 'en', targetLanguageIds: ['de', 'fr'], languageAccessPolicy: 'open', name: `Project ${id}`, identifier: `project-${id}`, description: '', visibility: 'private', logo: null, publicDownloads: false, createdAt: iso(T0), updatedAt: iso(T0 + id * HOUR), lastActivity: iso(T0 + id * HOUR), webUrl: `https://crowdin.com/project/project-${id}`, type: 0 });
  const projects = [project(11), project(12)];
  const file = (pid, id) => ({ id, projectId: pid, branchId: null, directoryId: null, name: `strings-${id}.json`, title: null, type: 'json', path: `/strings-${id}.json`, status: 'active', revisionId: 1, priority: 'normal', excludedTargetLanguages: null, createdAt: iso(T0), updatedAt: iso(T0 + HOUR) });
  const files = { 11: [file(11, 1), file(11, 2)], 12: [file(12, 3)] };
  const str = (pid, id) => ({ id, projectId: pid, branchId: null, identifier: `key.${id}`, text: id === 7 ? { one: 'One item', other: '%d items' } : `Text ${id}`, type: id === 7 ? 'plural' : 'text', context: '', maxLength: 0, isHidden: false, isDuplicate: false, masterStringId: null, hasPlurals: id === 7, isIcu: false, labelIds: [], webUrl: '', createdAt: iso(T0), updatedAt: iso(T0 + id * 1000), fileId: 1, directoryId: null, revision: 1 });
  const strings = { 11: Array.from({ length: 230 }, (_, k) => str(11, k + 1)), 12: [str(12, 900)] };
  const task = (pid, id) => ({ id, projectId: pid, creatorId: 9, type: 0, status: id === 1 ? 'done' : 'in_progress', title: `Translate batch ${id}`, assignees: [{ id: 9, username: 'translator', fullName: 'Translator', wordsCount: 100 }], fileIds: [1], progress: { total: 100, done: id === 1 ? 100 : 40, percent: id === 1 ? 100 : 40 }, sourceLanguageId: 'en', targetLanguageId: 'de', description: '', webUrl: '', wordsCount: 100, commentsCount: 0, deadline: null, startedAt: null, resolvedAt: id === 1 ? iso(T0 + 5 * HOUR) : null, createdAt: iso(T0), updatedAt: iso(T0 + HOUR), isArchived: false });
  const tasks = { 11: [task(11, 1), task(11, 2)], 12: [] };
  const prog = (lang, pct) => ({ words: { total: 1000, translated: 10 * pct, approved: 5 * pct }, phrases: { total: 230, translated: Math.round(2.3 * pct), approved: 0 }, translationProgress: pct, approvalProgress: pct / 2, languageId: lang });
  const progress = { 11: [prog('de', 80), prog('fr', 40)], 12: [prog('de', 0)] };
  const wrap = (list, q) => { const limit = Number(q.get('limit') || 25); const offset = Number(q.get('offset') || 0); return { data: list.slice(offset, offset + limit).map((d) => ({ data: d })), pagination: { offset, limit } }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: { code: 401, message: 'Unauthorized' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 429, message: 'Too Many Requests' } } };
    if (req.path === '/api/v2/user') return { json: { data: { id: 9, username: 'owner', email: 'owner@example.com' } } };
    if (req.path === '/api/v2/projects') return { json: wrap(projects, req.query) };
    const m = req.path.match(/^\/api\/v2\/projects\/(\d+)\/(files|strings|tasks|languages\/progress)$/);
    if (m) return { json: wrap({ files, strings, tasks, 'languages/progress': progress }[m[2]][m[1]] || [], req.query) };
    return { status: 404, json: { error: { code: 404, message: 'Not Found' } } };
  };
  return { handler, token: TOKEN, advance: () => tasks[12].push(task(12, 9)) };
};

module.exports = { createCrowdinApi, ORIGIN };
