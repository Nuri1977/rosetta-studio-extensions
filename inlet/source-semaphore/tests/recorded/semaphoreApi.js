'use strict';
// Recorded Semaphore API v1alpha for the tests, written by hand in the shape
// of Semaphore's API documentation (docs.semaphoreci.com/reference/api-v1alpha);
// NOT captured from a real account. Every name and address in it is made up.
//
// Authorization: Token header. Lists are arrays paged by page and a Link
// header. Pipeline and workflow times are { seconds, nanos }. Errors are
// { message }; one 429.

const ORIGIN = 'https://acme.semaphoreci.com';
const TOKEN = 'sem_recorded';
const HOUR = 3600;

const createSemaphoreApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 20 * 24 * HOUR;
  const at = (s) => ({ seconds: s, nanos: 500 });
  const project = (k) => ({ metadata: { name: `app-${k}`, id: `prj-${k}`, owner_id: 'usr-1', org_id: 'org-1', description: '' }, spec: { repository: { url: `git@github.com:example/app-${k}.git`, name: `app-${k}`, owner: 'example', pipeline_file: '.semaphore/semaphore.yml', run_on: ['branches'] }, visibility: 'private' } });
  const projects = [project(1), project(2)];
  const ppl = (p, k) => ({ ppl_id: `${p}-ppl${k}`, name: 'Build', project_id: p, wf_id: `${p}-wf${k}`, branch_name: 'main', commit_sha: `sha${k}`, yaml_file_name: 'semaphore.yml', working_directory: '.semaphore', state: 'DONE', result: k % 4 ? 'PASSED' : 'FAILED', result_reason: k % 4 ? 'TEST' : 'TEST', terminated_by: '', error_description: '', created_at: at(T0 + k * 60), pending_at: at(T0 + k * 60 + 1), queuing_at: at(T0 + k * 60 + 2), running_at: at(T0 + k * 60 + 3), stopping_at: { seconds: 0, nanos: 0 }, done_at: at(T0 + k * 60 + 40) });
  const wf = (p, k) => ({ wf_id: `${p}-wf${k}`, initial_ppl_id: `${p}-ppl${k}`, project_id: p, branch_id: 'br-1', branch_name: 'main', commit_sha: `sha${k}`, hook_id: `hook-${k}`, requester_id: 'usr-1', triggered_by: k === 1 ? 'API' : 'HOOK', created_at: at(T0 + k * 60) });
  const pipelines = { 'prj-1': Array.from({ length: 45 }, (_, k) => ppl('prj-1', 45 - k)), 'prj-2': [] };
  const workflows = { 'prj-1': Array.from({ length: 45 }, (_, k) => wf('prj-1', 45 - k)), 'prj-2': [] };
  const notifications = [{ metadata: { name: 'slack-main', id: 'n-1', create_time: T0, update_time: T0 + HOUR }, spec: { rules: [{ name: 'failures', filter: { results: ['failed'] }, notify: { slack: { endpoint: 'https://hooks.example.com/x' } } }] } }];
  const page = (all, req, size = 30) => {
    const p = Number(req.query.get('page') || 1);
    const q = new URLSearchParams(req.query); q.set('page', String(p + 1));
    const more = p * size < all.length;
    return { headers: more ? { link: `<${ORIGIN}${req.path}?${q}>; rel="next"` } : {}, json: all.slice((p - 1) * size, p * size) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const path = req.path.replace('/api/v1alpha', '');
    if (path === '/projects') return page(projects, req);
    if (path === '/notifications') return page(notifications, req);
    const list = { '/pipelines': pipelines, '/plumber-workflows': workflows }[path];
    if (list) return page(list[req.query.get('project_id')] || [], req);
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, token: TOKEN, advance: () => { pipelines['prj-2'].push(ppl('prj-2', 1)); workflows['prj-2'].push(wf('prj-2', 1)); } };
};

module.exports = { createSemaphoreApi, ORIGIN };
