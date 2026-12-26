'use strict';
// Recorded Travis CI API v3 for the tests, written by hand in the shape of
// Travis CI's API documentation (developer.travis-ci.com); NOT captured from
// a real account. Every name and address in it is made up.
//
// Authorization: token <token>, with Travis-API-Version: 3. Lists are
// { "@type", "@pagination": { limit, offset, count, is_first, is_last, next },
// <collection>: [...] } and take limit and offset. Errors are { "@type":
// "error", error_type, error_message }; one 429.

const ORIGIN = 'https://api.travis-ci.com';
const TOKEN = 'travis-recorded-token';
const HOUR = 3600 * 1000;

const createTravisApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const repo = (id) => ({ '@type': 'repository', id, name: `app-${id}`, slug: `example/app-${id}`, description: '', github_id: 9000 + id, vcs_id: String(9000 + id), vcs_type: 'GithubRepository', github_language: 'JavaScript', active: true, private: id === 2, owner: { '@type': 'organization', id: 77, login: 'example' }, default_branch: { '@type': 'branch', name: 'main' }, starred: false, managed_by_installation: true, active_on_org: false });
  const repos = [repo(1), repo(2)];
  const build = (k) => ({ '@type': 'build', id: 5000 + k, number: String(k), state: k % 10 === 0 ? 'failed' : 'passed', duration: 120 + k, event_type: k % 7 === 0 ? 'pull_request' : 'push', previous_state: 'passed', pull_request_title: k % 7 === 0 ? `PR ${k}` : null, pull_request_number: k % 7 === 0 ? k : null, started_at: iso(T0 + k * HOUR), finished_at: iso(T0 + k * HOUR + 120000), private: false, repository: { id: 1 + (k % 2), name: `app-${1 + (k % 2)}`, slug: `example/app-${1 + (k % 2)}` }, branch: { name: 'main' }, tag: null, commit: { id: k, sha: `abc${k}`, ref: 'refs/heads/main', message: `Commit ${k}`, compare_url: '', committed_at: iso(T0 + k * HOUR) }, jobs: [{ id: 7000 + k }], stages: [], created_by: { id: 1, login: 'dev' }, updated_at: iso(T0 + k * HOUR + 120000) });
  const builds = Array.from({ length: 150 }, (_, k) => build(150 - k));
  const branches = { 1: [{ name: 'main', repository: { id: 1 }, default_branch: true, exists_on_github: true, last_build: { id: 5149, number: '149', state: 'passed' } }, { name: 'dev', repository: { id: 1 }, default_branch: false, exists_on_github: true, last_build: null }], 2: [{ name: 'main', repository: { id: 2 }, default_branch: true, exists_on_github: true, last_build: { id: 5150, number: '150', state: 'failed' } }] };
  const crons = { 1: [{ id: 30, repository: { id: 1 }, branch: { name: 'main' }, interval: 'daily', dont_run_if_recent_build_exists: true, last_run: iso(T0), next_run: iso(T0 + 24 * HOUR), created_at: iso(T0 - HOUR), active: true }], 2: [] };
  const wrap = (type, all, q, path) => { const limit = Number(q.get('limit') || 25); const offset = Number(q.get('offset') || 0); const last = offset + limit >= all.length; return { '@type': type, '@pagination': { limit, offset, count: all.length, is_first: offset === 0, is_last: last, next: last ? null : { '@href': `${path}?limit=${limit}&offset=${offset + limit}`, offset: offset + limit, limit } }, [type]: all.slice(offset, offset + limit) }; };
  const handler = (req) => {
    if (req.headers['travis-api-version'] !== '3') return { status: 400, json: { '@type': 'error', error_type: 'wrong_version', error_message: 'Travis-API-Version 3 expected' } };
    if (req.headers.authorization !== `token ${TOKEN}`) return { status: 403, json: { '@type': 'error', error_type: 'login_required', error_message: 'login required' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { '@type': 'error', error_type: 'rate_limited', error_message: 'too many requests' } };
    if (req.path === '/user') return { json: { '@type': 'user', id: 1, login: 'dev', name: 'Dev' } };
    if (req.path === '/repos') return { json: wrap('repositories', repos, req.query, req.path) };
    if (req.path === '/builds') return { json: wrap('builds', builds, req.query, req.path) };
    const m = req.path.match(/^\/repo\/(\d+)\/(branches|crons)$/);
    if (m) return { json: wrap(m[2], ({ branches, crons })[m[2]][m[1]] || [], req.query, req.path) };
    return { status: 404, json: { '@type': 'error', error_type: 'not_found', error_message: 'resource not found' } };
  };
  return { handler, token: TOKEN, advance: () => builds.unshift(build(151)) };
};

module.exports = { createTravisApi, ORIGIN };
