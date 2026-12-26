'use strict';
// Recorded Harbor API v2.0 for the tests, written by hand in the shape of
// Harbor's API reference (goharbor.io, swagger v2.0); NOT captured from a real
// registry. Every name and digest in it is made up.
//
// Basic auth on <harbor>/api/v2.0. Lists take page and page_size and answer
// a plain list (with X-Total-Count). Artifacts are under
// /projects/<project>/repositories/<repository, URL-encoded twice>/artifacts.
// /audit-logs takes q=op_time=[from~to] ("YYYY-MM-DD HH:MM:SS") and sort.
// Errors are { errors: [{ code, message }] }; one 429.

const ORIGIN = 'https://harbor.example.com';
const AUTH = `Basic ${Buffer.from('robot$reader:harbor_recorded_secret').toString('base64')}`;
const HOUR = 3600000;

const createHarborApi = () => {
  let calls = 0;
  const projects = [{ project_id: 1, name: 'library', owner_id: 1, owner_name: 'admin', registry_id: null, repo_count: 2, metadata: { public: 'true' }, creation_time: '2026-01-01T10:00:00.000Z', update_time: '2026-01-01T10:00:00.000Z' }, { project_id: 2, name: 'team', owner_id: 1, owner_name: 'admin', repo_count: 1, metadata: { public: 'false' }, creation_time: '2026-02-01T10:00:00.000Z', update_time: '2026-02-01T10:00:00.000Z' }];
  const repos = [['library/nginx', 1, 2], ['library/redis', 1, 1], ['team/web/app', 2, 1], ['team/empty', 2, 0]].map(([name, pid, count], i) => ({ id: 10 + i, project_id: pid, name, description: '', artifact_count: count, pull_count: 5, creation_time: '2026-01-02T10:00:00.000Z', update_time: '2026-01-03T10:00:00.000Z' }));
  const art = (id, repoId, tag) => ({ id, type: 'IMAGE', media_type: 'application/vnd.docker.container.image.v1+json', manifest_media_type: 'application/vnd.docker.distribution.manifest.v2+json', project_id: 1, repository_id: repoId, digest: `sha256:${String(id).repeat(8)}`, size: 1000 * id, push_time: '2026-01-05T10:00:00.000Z', pull_time: '0001-01-01T00:00:00.000Z', tags: [{ id: id * 10, name: tag, repository_id: repoId, artifact_id: id, push_time: '2026-01-05T10:00:00.000Z', immutable: false }], labels: null, extra_attrs: { architecture: 'amd64', os: 'linux' } });
  const artifacts = { 'nginx': [art(101, 10, '1.27'), art(102, 10, 'latest')], 'redis': [art(103, 11, '7')], 'web%252Fapp': [art(105, 12, 'v1')] };
  const logs = [];
  const base = Date.parse('2026-06-01T00:00:00Z');
  const addLog = (k, t) => logs.push({ id: 500 + k, username: 'admin', resource: 'library/nginx:latest', resource_type: 'artifact', operation: k % 2 ? 'pull' : 'create', op_time: new Date(t).toISOString() });
  for (let k = 0; k < 150; k += 1) addLog(k, base + k * HOUR);
  const page = (req, all) => {
    const size = Number(req.query.get('page_size') || 10);
    const n = Number(req.query.get('page') || 1);
    return { headers: { 'x-total-count': String(all.length) }, json: all.slice((n - 1) * size, n * size) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { errors: [{ code: 'UNAUTHORIZED', message: 'unauthorized' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: 'TOO_MANY_REQUESTS', message: 'too many requests' }] } };
    if (req.path === '/api/v2.0/projects') return page(req, projects);
    if (req.path === '/api/v2.0/repositories') return page(req, repos);
    // The raw path keeps the double encoding: /repositories/web%252Fapp/.
    const m = req.path.match(/^\/api\/v2\.0\/projects\/([^/]+)\/repositories\/([^/]+)\/artifacts$/);
    if (m) {
      const list = artifacts[m[2]];
      if (!list) return { status: 404, json: { errors: [{ code: 'NOT_FOUND', message: `repository ${m[2]} not found` }] } };
      return page(req, list);
    }
    if (req.path === '/api/v2.0/audit-logs') {
      const r = (req.query.get('q') || '').match(/^op_time=\[(.{19})~(.{19})\]$/);
      if (!r) return { status: 400, json: { errors: [{ code: 'BAD_REQUEST', message: 'bad q' }] } };
      const [from, to] = [Date.parse(`${r[1].replace(' ', 'T')}Z`), Date.parse(`${r[2].replace(' ', 'T')}Z`)];
      return page(req, logs.filter((l) => Date.parse(l.op_time) >= from && Date.parse(l.op_time) <= to));
    }
    return { status: 404, json: { errors: [{ code: 'NOT_FOUND', message: 'not found' }] } };
  };
  // A new artifact in redis and a new audit log entry.
  return { handler, advance: () => { artifacts.redis.push(art(104, 11, '7.2')); repos[1].artifact_count = 2; addLog(150, Date.parse('2026-12-20T10:00:00Z')); } };
};

module.exports = { createHarborApi, ORIGIN };
