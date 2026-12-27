'use strict';
// Recorded Phorge Conduit API for the tests, written by hand in the shape of
// Conduit's documentation (we.phorge.it/book/phorge/article/conduit and each
// method's *.search help); NOT captured from a real server. Every task, user
// and repository in it is made up.
//
// POST /api/<method> with a form: api.token, constraints, attachments, limit,
// after. Answers are { result: { data, cursor }, error_code, error_info };
// errors come with HTTP 200. Times are seconds.

const ORIGIN = 'https://phorge.example.com';
const TOKEN = 'api-recordedphorge0000000000';

const createPhorgeApi = () => {
  let calls = 0;
  const s = (iso) => Date.parse(iso) / 1000;
  const obj = (id, type, created, modified, fields, attachments = {}) => ({ id, type, phid: `PHID-${type}-${String(id).padStart(4, '0')}`, fields: { ...fields, dateCreated: s(created), dateModified: s(modified), policy: { view: 'users', edit: 'users' } }, attachments });
  const task = (id, name, modified, status = 'open') => obj(id, 'TASK', '2026-12-01T10:00:00Z', modified, { name, description: { raw: `About ${name}` }, authorPHID: 'PHID-USER-0001', ownerPHID: id === 1 ? 'PHID-USER-0002' : null, status: { value: status, name: status, color: null }, priority: { value: 50, name: 'Normal', color: 'orange', subpriority: 0 }, points: id === 1 ? '3' : null, subtype: 'default', closerPHID: null, dateClosed: null, spacePHID: null }, { projects: { projectPHIDs: ['PHID-PROJ-0001'] } });
  const tasks = [task(1, 'Fix login', '2026-12-10T10:00:00Z'), task(2, 'Write docs', '2026-12-11T10:00:00Z'), task(3, 'Old idea', '2026-11-20T10:00:00Z', 'wontfix')];
  const rev = (id, title, modified) => obj(id, 'DREV', '2026-12-05T10:00:00Z', modified, { title, uri: `${ORIGIN}/D${id}`, authorPHID: 'PHID-USER-0002', status: { value: 'needs-review', name: 'Needs Review', closed: false, 'color.ansi': 'magenta' }, repositoryPHID: 'PHID-REPO-0001', diffPHID: `PHID-DIFF-${id}`, summary: 'Small change', testPlan: 'Ran the tests', isDraft: false, holdAsDraft: false });
  const revisions = [rev(10, 'Fix login redirect', '2026-12-12T10:00:00Z')];
  const projects = [obj(1, 'PROJ', '2026-01-01T10:00:00Z', '2026-06-01T10:00:00Z', { name: 'Web', slug: 'web', subtype: 'default', milestone: null, depth: 0, parent: null, icon: { key: 'project', name: 'Project', icon: 'fa-briefcase' }, color: { key: 'blue', name: 'Blue' }, description: 'The website' })];
  const users = [1, 2, 3].map((i) => obj(i, 'USER', '2025-01-01T10:00:00Z', '2026-12-01T10:00:00Z', { username: `user${i}`, realName: `User ${i}`, roles: i === 1 ? ['admin', 'verified', 'approved', 'activated'] : ['verified', 'approved', 'activated'], policy: {} }));
  const repositories = [obj(1, 'REPO', '2025-03-01T10:00:00Z', '2026-12-01T10:00:00Z', { name: 'Web', vcs: 'git', callsign: 'WEB', shortName: 'web', status: 'active', isImporting: false, almanacServicePHID: null, refRules: {}, defaultBranch: 'main', description: { raw: 'Website code' } })];
  const page = (body, all, filter) => {
    if (body.after === '') return { json: { result: null, error_code: 'ERR-CONDUIT-CORE', error_info: 'Empty cursor.' } };
    const limit = Number(body.limit || 100);
    let list = all.filter(filter || (() => true)).sort((a, b) => b.id - a.id);
    if (body.after) list = list.filter((r) => r.id < Number(body.after));
    const data = list.slice(0, limit);
    const after = list.length > limit ? String(data[data.length - 1].id) : null;
    return { json: { result: { data, maps: {}, query: { queryKey: null }, cursor: { limit, after, before: null, order: null } }, error_code: null, error_info: null } };
  };
  const since = (body) => { const m = Number(body['constraints[modifiedStart]'] || 0); return (r) => r.fields.dateModified >= m; };
  const handler = (req) => {
    if (req.method !== 'POST') return { status: 404, text: 'not found' };
    const body = req.body || {};
    if (body['api.token'] !== TOKEN) return { json: { result: null, error_code: 'ERR-INVALID-AUTH', error_info: 'API token "x" has the wrong format.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    switch (req.path) {
      case '/api/user.whoami': return { json: { result: { phid: 'PHID-USER-0001', userName: 'user1', realName: 'User 1' }, error_code: null, error_info: null } };
      case '/api/maniphest.search': return body['attachments[projects]'] === '1' ? page({ ...body, limit: 2 }, tasks, since(body)) : { status: 400, text: 'no attachments' };
      case '/api/differential.revision.search': return page(body, revisions, since(body));
      case '/api/project.search': return page(body, projects);
      case '/api/user.search': return page(body, users);
      case '/api/diffusion.repository.search': return page(body, repositories);
      default: return { status: 404, text: 'not found' };
    }
  };
  const advance = () => {
    tasks[0].fields.status.value = 'resolved';
    tasks[0].fields.dateModified = s('2026-12-21T10:00:00Z');
    tasks.push(task(4, 'New page', '2026-12-21T11:00:00Z'));
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createPhorgeApi, ORIGIN };
