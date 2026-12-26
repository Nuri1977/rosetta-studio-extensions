'use strict';
// Recorded Gitea API for the tests, written by hand in the shape of Gitea's
// API reference (/api/swagger); NOT captured from a real server. Every name
// and address in it is made up.
//
// Token header (Authorization: token …). Lists take page and limit (50 at
// most); /repos/search answers { ok, data }, the rest a bare array.
// /repos/issues/search takes type, state and since (updated at or after).
// Errors are { message, url }; one 429.

const ORIGIN = 'https://git.example.com';
const AUTH = 'token gt_recorded_token';
const HOUR = 3600 * 1000;

const createGiteaApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const repos = ['api', 'web', 'docs'].map((name, k) => ({ id: k + 1, name, full_name: `acme/${name}`, owner: { id: 9, login: 'acme' }, description: `The ${name}`, private: k !== 2, fork: false, archived: false, mirror: false, default_branch: 'main', language: k ? 'TypeScript' : 'Go', stars_count: 3 * k, forks_count: k, open_issues_count: 10, open_pr_counter: 2, size: 1024, html_url: `${ORIGIN}/acme/${name}`, created_at: iso(T0), updated_at: iso(T0 + k * HOUR) }));
  const issue = (k, pull) => ({ id: (pull ? 5000 : 1000) + k, number: k + 1, repository: { id: (k % 3) + 1, name: repos[k % 3].name, owner: 'acme', full_name: repos[k % 3].full_name }, title: `${pull ? 'Change' : 'Bug'} ${k}`, state: k % 4 ? 'open' : 'closed', user: { id: 2, login: 'dev' }, labels: k % 2 ? [{ id: 1, name: 'bug' }] : [], milestone: k % 5 ? null : { id: 1, title: 'v1.0' }, assignees: null, comments: k % 7, html_url: `${ORIGIN}/acme/x/issues/${k + 1}`, created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + k * HOUR), closed_at: k % 4 ? null : iso(T0 + k * HOUR), pull_request: pull ? { merged: k % 4 === 0, merged_at: k % 4 ? null : iso(T0 + k * HOUR) } : null });
  const issues = Array.from({ length: 130 }, (_, k) => issue(k, false));
  const pulls = Array.from({ length: 40 }, (_, k) => issue(k, true));
  const orgs = [{ id: 9, username: 'acme', full_name: 'Acme', description: '', website: '', location: 'Skopje', visibility: 'public', repo_admin_change_team_access: false }];
  const releases = { 'acme/api': [{ id: 1, tag_name: 'v1.0.0', target_commitish: 'main', name: 'First', body: 'Notes', draft: false, prerelease: false, author: { login: 'dev' }, html_url: `${ORIGIN}/acme/api/releases/tag/v1.0.0`, created_at: iso(T0), published_at: iso(T0) }, { id: 2, tag_name: 'v1.1.0-rc1', target_commitish: 'main', name: 'RC', body: '', draft: false, prerelease: true, author: { login: 'dev' }, html_url: `${ORIGIN}/acme/api/releases/tag/v1.1.0-rc1`, created_at: iso(T0 + HOUR), published_at: iso(T0 + HOUR) }] };
  const slice = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 30), 50);
    const p = Number(q.get('page') || 1);
    return rows.slice((p - 1) * limit, p * limit);
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { message: 'invalid username, password or token', url: `${ORIGIN}/api/swagger` } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'rate limit exceeded' } };
    const q = req.query;
    if (req.path === '/api/v1/user') return { json: { id: 2, login: 'dev', full_name: 'Dev' } };
    if (req.path === '/api/v1/repos/search') return { json: { ok: true, data: slice(repos, q) } };
    if (req.path === '/api/v1/user/orgs') return { json: slice(orgs, q) };
    if (req.path === '/api/v1/repos/issues/search') {
      const since = q.get('since') ? Date.parse(q.get('since')) : 0;
      const rows = (q.get('type') === 'pulls' ? pulls : issues).filter((r) => Date.parse(r.updated_at) >= since).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
      return { json: slice(rows, q) };
    }
    const m = req.path.match(/^\/api\/v1\/repos\/(\w+\/\w+)\/releases$/);
    if (m) return { json: slice(releases[m[1]] || [], q) };
    return { status: 404, json: { message: 'not found' } };
  };
  return { handler, advance: () => issues.push(issue(130, false)) };
};

module.exports = { createGiteaApi, ORIGIN };
