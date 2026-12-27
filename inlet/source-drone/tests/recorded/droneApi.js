'use strict';
// Recorded Drone REST API for the tests, written by hand in the shape of
// Drone's API documentation (docs.drone.io/api); NOT captured from a real
// server. Every name and ID in it is made up.
//
// Bearer personal token. Builds page with page and per_page; the other lists
// come whole. Times are unix seconds. Errors are { message }.

const ORIGIN = 'https://drone.example.com';
const KEY = 'drone_recorded';

const createDroneApi = () => {
  let calls = 0;
  const at = (d) => 1790000000 + d * 3600;
  const repo = (id, name, active) => ({ id, uid: String(1000 + id), user_id: 1, namespace: 'acme', name, slug: `acme/${name}`, scm: '', git_http_url: `https://git.example.com/acme/${name}.git`, git_ssh_url: '', link: `https://git.example.com/acme/${name}`, default_branch: 'main', private: true, visibility: 'private', active, config_path: '.drone.yml', trusted: false, protected: false, ignore_forks: false, ignore_pull_requests: false, auto_cancel_pull_requests: false, timeout: 60, counter: active ? 101 : 0, synced: at(1), created: at(1), updated: at(2), version: 3 });
  const repos = [repo(1, 'api', true), repo(2, 'web', true), repo(3, 'old', false)];
  const build = (repoId, n) => ({ id: repoId * 1000 + n, repo_id: repoId, trigger: '@hook', number: n, parent: 0, status: n % 7 ? 'success' : 'failure', event: 'push', action: '', link: 'https://git.example.com/acme/x/commit/abc', timestamp: 0, title: '', message: `Commit ${n}`, before: 'aaa', after: 'bbb', ref: 'refs/heads/main', source_repo: '', source: 'main', target: 'main', author_login: 'dev', author_name: 'Dev', author_email: 'dev@example.com', author_avatar: '', sender: 'dev', started: at(n), finished: at(n) + 120, created: at(n), updated: at(n) + 120, version: 3 });
  const builds = { api: Array.from({ length: 101 }, (_, k) => build(1, 101 - k)), web: [build(2, 1)] };
  const crons = { api: [{ id: 5, repo_id: 1, name: 'nightly', expr: '0 0 0 * * *', next: at(30), prev: at(6), event: 'push', branch: 'main', target: '', disabled: false, created: at(1), updated: at(1), version: 1 }], web: [] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Requests' } };
    if (req.path === '/api/user') return { json: { id: 1, login: 'dev', email: 'dev@example.com', admin: false, active: true } };
    if (req.path === '/api/user/repos') return { json: repos };
    const m = req.path.match(/^\/api\/repos\/acme\/(\w+)\/(builds|cron)$/);
    if (m && m[2] === 'builds') {
      const size = Number(req.query.get('per_page') || 25); const page = Number(req.query.get('page') || 1);
      return { json: (builds[m[1]] || []).slice((page - 1) * size, page * size) };
    }
    if (m) return { json: crons[m[1]] || [] };
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => { builds.api.unshift(build(1, 102)); repos.push(repo(4, 'docs', false)); };
  return { handler, key: KEY, advance };
};

module.exports = { createDroneApi, ORIGIN };
