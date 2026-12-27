'use strict';
// Recorded Quay API (v1) for the tests, written by hand in the shape of the
// Quay API reference (docs.projectquay.io); NOT captured from quay.io. Every
// name in it is made up.
//
// Bearer token. Repositories and logs page with an opaque next_page token;
// tags page with ?page and answer has_additional. Logs take starttime and
// endtime as MM/DD/YYYY and come newest first. Times are RFC 2822 text, tag
// start_ts is seconds. Errors are { error_message, detail }; one 429.

const ORIGIN = 'https://quay.io';
const TOKEN = 'quay-recorded-token';
const DAY = 24 * 3600 * 1000;

const createQuayApi = () => {
  let calls = 0;
  const T0 = Date.now() - 10 * DAY;
  const rfc = (t) => new Date(t).toUTCString().replace('GMT', '-0000');
  const mdy = (t) => { const d = new Date(t); return `${String(d.getUTCMonth() + 1).padStart(2, '0')}/${String(d.getUTCDate()).padStart(2, '0')}/${d.getUTCFullYear()}`; };
  const repo = (k) => ({ namespace: 'acme', name: `app${k}`, description: k === 1 ? 'Main app' : null, is_public: k % 2 === 0, kind: 'image', state: 'NORMAL', last_modified: Math.floor((T0 + k * 3600000) / 1000), popularity: k * 1.5, is_starred: false });
  const repos = Array.from({ length: 3 }, (_, k) => repo(k + 1));
  const tag = (r, k) => ({ name: `v${k}`, reversion: false, start_ts: Math.floor((T0 + k * 60000) / 1000), manifest_digest: `sha256:${r}${k}`.padEnd(71, '0'), is_manifest_list: false, size: 1000 * k, last_modified: rfc(T0 + k * 60000) });
  const tags = { app1: Array.from({ length: 150 }, (_, k) => tag(1, k + 1)), app2: [tag(2, 1)], app3: [] };
  const org = { name: 'acme', email: 'ops@example.com', is_admin: true, teams: { owners: { name: 'owners', description: '', role: 'admin', avatar: {}, can_view: true, repo_count: 0, member_count: 2, is_synced: false }, devs: { name: 'devs', description: 'Developers', role: 'creator', avatar: {}, can_view: true, repo_count: 2, member_count: 5, is_synced: false } } };
  const members = [{ name: 'jane', kind: 'user', avatar: {}, teams: [{ name: 'owners', avatar: {} }], repositories: ['app1'] }, { name: 'acme+ci', kind: 'robot', avatar: {}, teams: [], repositories: ['app1', 'app2'] }];
  const robots = [{ name: 'acme+ci', description: 'CI pushes', created: rfc(T0), last_accessed: rfc(T0 + DAY), teams: [], repositories: ['app1'], token: 'not-read' }];
  const log = (k) => ({ kind: k % 4 ? 'pull_repo' : 'push_repo', metadata: { repo: 'app1', namespace: 'acme' }, ip: '203.0.113.9', datetime: rfc(T0 + k * 30 * 60000), performer: k % 4 ? null : { kind: 'user', name: 'jane', is_robot: false }, namespace: { kind: 'org', name: 'acme' } });
  const logs = Array.from({ length: 130 }, (_, k) => log(k + 1));
  const tokenPage = (list, req, size) => { const n = Number(req.query.get('next_page') || 0); const part = list.slice(n * size, n * size + size); return { part, next: (n + 1) * size < list.length ? String(n + 1) : undefined }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'invalid_token', error_message: 'Invalid OAuth token', detail: 'Invalid OAuth token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Too many requests' } };
    const p = req.path.replace('/api/v1', '');
    if (p === '/organization/acme') return { json: org };
    if (p === '/repository' && req.query.get('namespace') === 'acme') { const { part, next } = tokenPage(repos, req, 2); return { json: { repositories: part, next_page: next } }; }
    let m = /^\/repository\/acme\/([^/]+)\/tag\/$/.exec(p);
    if (m) { const all = tags[m[1]]; const n = Number(req.query.get('page') || 1); const size = Number(req.query.get('limit') || 50); return { json: { tags: all.slice((n - 1) * size, n * size), page: n, has_additional: n * size < all.length } }; }
    if (p === '/organization/acme/members') return { json: { members } };
    if (p === '/organization/acme/robots') return { json: { robots } };
    if (p === '/organization/acme/logs') {
      const [sm, sd, sy] = req.query.get('starttime').split('/').map(Number);
      const [em, ed, ey] = req.query.get('endtime').split('/').map(Number);
      const from = Date.UTC(sy, sm - 1, sd); const to = Date.UTC(ey, em - 1, ed) + DAY;
      const inRange = logs.filter((l) => { const t = Date.parse(l.datetime); return t >= from && t < to; }).sort((a, b) => Date.parse(b.datetime) - Date.parse(a.datetime));
      const { part, next } = tokenPage(inRange, req, 50);
      return { json: { start_time: rfc(from), end_time: rfc(to), logs: part, next_page: next } };
    }
    return { status: 404, json: { detail: 'Not Found', error_message: 'Not Found' } };
  };
  const advance = () => {
    const now = Date.now();
    logs.push({ ...log(131), datetime: rfc(now - 120000) }, { ...log(132), kind: 'change_repo_visibility', datetime: rfc(now - 60000) });
    repos.push(repo(4)); tags.app4 = [];
  };
  return { handler, token: TOKEN, advance, mdy };
};

module.exports = { createQuayApi, ORIGIN };
