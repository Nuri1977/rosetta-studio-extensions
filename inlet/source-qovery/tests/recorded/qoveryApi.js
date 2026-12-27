'use strict';
// Recorded Qovery API for the tests, written by hand in the shape of Qovery's
// API reference (qovery.com/docs/api-reference); NOT captured from a real
// account. Every name in it is made up.
//
// Authorization: Token <token> on api.qovery.com. /organization,
// /organization/{id}/project, /organization/{id}/environments and
// /environment/{id}/application answer { results }, unpaged.

const ORIGIN = 'https://api.qovery.com';
const TOKEN = 'qov_recorded_token';
const T = '2026-02-01T10:00:00Z';

const createQoveryApi = () => {
  let calls = 0;
  const orgs = [{ id: 'o-1', name: 'Acme', description: null, plan: 'TEAM', website_url: null, owner: 'u-1', created_at: T, updated_at: T }, { id: 'o-2', name: 'Acme Labs', description: 'Experiments', plan: 'FREE', website_url: null, owner: 'u-1', created_at: T, updated_at: null }];
  const projects = { 'o-1': [{ id: 'p-1', name: 'Shop', description: null, associated_environments_count: 3, organization: { id: 'o-1' }, created_at: T, updated_at: T }, { id: 'p-2', name: 'Data', description: 'dbt jobs', associated_environments_count: 1, organization: { id: 'o-1' }, created_at: T }], 'o-2': [{ id: 'p-3', name: 'Sandbox', description: null, associated_environments_count: 1, organization: { id: 'o-2' }, created_at: T }] };
  const env = (id, name, mode, p, o) => ({ id, name, mode, project: { id: p }, organization: { id: o }, created_at: T, updated_at: T });
  const envs = { 'o-1': [env('e-1', 'production', 'PRODUCTION', 'p-1', 'o-1'), env('e-2', 'staging', 'STAGING', 'p-1', 'o-1'), env('e-3', 'pr-42', 'PREVIEW', 'p-1', 'o-1'), env('e-4', 'production', 'PRODUCTION', 'p-2', 'o-1')], 'o-2': [env('e-5', 'dev', 'DEVELOPMENT', 'p-3', 'o-2')] };
  const app = (id, e, name, branch) => ({ id, name, description: null, environment: { id: e }, service_type: 'APPLICATION', icon_uri: 'app://qovery-console/application', healthchecks: {}, build_mode: 'DOCKER', dockerfile_path: 'Dockerfile', cpu: 500, memory: 512, min_running_instances: 1, max_running_instances: e === 'e-1' ? 4 : 1, auto_deploy: e !== 'e-1', auto_preview: false, git_repository: { provider: 'GITHUB', owner: 'acme', name, url: `https://github.com/acme/${name}.git`, branch, deployed_commit_id: `c0ffee${id}` }, ports: [{ id: `pt-${id}`, internal_port: 8080, external_port: 443, publicly_accessible: true, protocol: 'HTTP' }], storage: [], created_at: T, updated_at: T });
  const apps = { 'e-1': [app('a-1', 'e-1', 'web', 'main'), app('a-2', 'e-1', 'api', 'main')], 'e-2': [app('a-3', 'e-2', 'web', 'staging'), app('a-4', 'e-2', 'api', 'staging')], 'e-3': [app('a-5', 'e-3', 'web', 'feature/cart')], 'e-4': [app('a-6', 'e-4', 'dbt-runner', 'main')], 'e-5': [] };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { status: 401, error: 'Unauthorized', message: 'Invalid API token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, error: 'Too Many Requests', message: 'Rate limit exceeded' } };
    let m;
    if (req.path === '/organization') return { json: { results: orgs } };
    if ((m = req.path.match(/^\/organization\/([^/]+)\/project$/)) && projects[m[1]]) return { json: { results: projects[m[1]] } };
    if ((m = req.path.match(/^\/organization\/([^/]+)\/environments$/)) && envs[m[1]]) return { json: { results: envs[m[1]] } };
    if ((m = req.path.match(/^\/environment\/([^/]+)\/application$/)) && apps[m[1]]) return { json: { results: apps[m[1]] } };
    return { status: 404, json: { status: 404, error: 'Not Found', message: 'Not found' } };
  };
  return { token: TOKEN, handler, advance: () => { apps['e-5'].push(app('a-7', 'e-5', 'notebook', 'dev')); apps['e-1'][0].max_running_instances = 6; } };
};

module.exports = { createQoveryApi, ORIGIN };
