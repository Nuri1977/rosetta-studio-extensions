'use strict';
// Recorded Woodpecker CI answers for the tests, written by hand in the shape
// of Woodpecker's REST API documentation (woodpecker-ci.org/api, its
// swagger); NOT captured from a real server. Every name in it is made up.
//
// A personal token as bearer. /user/repos and /repos/{id}/pipelines answer
// bare lists paged with page and perPage; pipelines take after (RFC 3339,
// kept) and come newest first. Times are Unix seconds (0 when not yet).
// Errors are plain text or { message }; one 429 on the way.

const ORIGIN = 'https://ci.example.com';
const TOKEN = 'wp_recorded_token';
const T0 = Date.UTC(2026, 0, 1) / 1000;
const H = 3600;

const createWoodpeckerApi = () => {
  let calls = 0;
  const repos = [1, 2, 3, 4].map((k) => ({ id: k, forge_remote_id: String(100 + k), owner: 'acme', name: `app-${k}`, full_name: `acme/app-${k}`, avatar_url: '', forge_url: `https://git.example.com/acme/app-${k}`, clone_url: `https://git.example.com/acme/app-${k}.git`, default_branch: 'main', scm: 'git', timeout: 60, visibility: 'private', private: true, trusted: { network: false, volumes: false, security: false }, require_approval: 'forks', active: k !== 4, allow_pr: true, config_file: '.woodpecker' }));
  const pipelines = { 1: [], 2: [], 3: [], 4: [] };
  let id = 0;
  [1, 2, 3, 4].forEach((r) => { for (let k = 1; k <= (r === 1 ? 120 : 20); k += 1) { id += 1; pipelines[r].unshift({ id, number: k, parent: 0, event: k % 5 ? 'push' : 'pull_request', status: k % 7 ? 'success' : 'failure', errors: null, created: T0 - (200 - k) * H, updated: T0 - (200 - k) * H + 300, started: T0 - (200 - k) * H + 10, finished: T0 - (200 - k) * H + 250, deploy_to: '', commit: `abc${k}`, branch: 'main', ref: 'refs/heads/main', refspec: '', title: '', message: `Fix ${k}`, timestamp: T0 - (200 - k) * H, sender: 'ana', author: 'ana', author_avatar: '', author_email: 'ana@co.example', forge_url: 'https://git.example.com/x' }); } });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, text: 'Unauthorized', headers: { 'content-type': 'text/plain' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const per = Number(req.query.get('perPage') || 50);
    const n = Number(req.query.get('page') || 1);
    if (req.path === '/api/user') return { json: { id: 1, login: 'ana', email: 'ana@co.example', admin: false } };
    if (req.path === '/api/user/repos') return { json: (req.query.get('all') === 'true' ? repos : repos.filter((r) => r.active)).slice((n - 1) * per, n * per) };
    const m = req.path.match(/^\/api\/repos\/(\d+)\/pipelines$/);
    if (m && pipelines[m[1]]) {
      const after = req.query.get('after');
      if (after && Number.isNaN(Date.parse(after))) return { status: 400, json: { message: 'bad after' } };
      const kept = pipelines[m[1]].filter((p) => !after || p.created * 1000 >= Date.parse(after));
      return { json: kept.slice((n - 1) * per, n * per) };
    }
    return { status: 404, json: { message: 'not found' } };
  };
  const advance = () => {
    pipelines[2].unshift({ ...pipelines[2][0], id: 999, number: 21, status: 'running', created: T0 + H, updated: T0 + H, started: T0 + H, finished: 0 });
  };
  return { key: TOKEN, handler, advance };
};

module.exports = { createWoodpeckerApi, ORIGIN };
