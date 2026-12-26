'use strict';
// Recorded AppVeyor REST API for the tests, written by hand in the shape of
// AppVeyor's API documentation (appveyor.com/docs/api); NOT captured from a
// real account. Every name and address in it is made up.
//
// Bearer token; a user-level key puts /account/<name> before the paths.
// History is { project, builds } newest first, recordsNumber a page, and
// startBuildId asks for the builds older than that build.

const ORIGIN = 'https://ci.appveyor.com';
const TOKEN = 'v2.recorded';
const HOUR = 3600 * 1000;

const createAppveyorApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('Z', '0000+00:00');
  const project = (id, slug) => ({ projectId: id, accountId: 7, accountName: 'acme', builds: [], name: slug, slug, repositoryType: 'gitHub', repositoryScm: 'git', repositoryName: `acme/${slug}`, repositoryBranch: 'main', isPrivate: false, skipBranchesWithoutAppveyorYml: false, created: iso(T0), updated: iso(T0) });
  const projects = [project(11, 'web'), project(12, 'cli')];
  const build = (id, k) => ({ buildId: id, jobs: [{ jobId: `job${id}`, name: 'Image: Ubuntu', status: 'success' }], buildNumber: id % 1000, version: `1.0.${id}`, message: `Commit ${id}`, branch: 'main', isTag: false, commitId: `c${id}`, authorName: 'Dev', authorUsername: 'dev', committerName: 'Dev', committerUsername: 'dev', committed: iso(T0 + k * HOUR), messages: [], status: id % 9 ? 'success' : 'failed', started: iso(T0 + k * HOUR + 60000), finished: iso(T0 + k * HOUR + 300000), created: iso(T0 + k * HOUR), updated: iso(T0 + k * HOUR + 300000) });
  // newest first
  const builds = { web: Array.from({ length: 230 }, (_, k) => build(1000 + k, k)).reverse(), cli: [build(5000, 3)] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Authorization required' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const path = req.path.replace(/^\/api\/account\/acme/, '/api');
    if (!req.path.startsWith('/api/account/acme/')) return { status: 401, json: { message: 'Authorization required' } };
    if (path === '/api/projects') return { json: projects };
    const m = path.match(/^\/api\/projects\/acme\/(\w+)\/history$/);
    if (m && builds[m[1]]) {
      const n = Number(req.query.get('recordsNumber'));
      if (!n) return { status: 400, json: { message: 'recordsNumber is required' } };
      const from = req.query.get('startBuildId');
      const all = builds[m[1]];
      const i = from ? all.findIndex((b) => b.buildId === Number(from)) + 1 : 0;
      return { json: { project: projects.find((p) => p.slug === m[1]), builds: all.slice(i, i + n) } };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { builds.web.unshift({ ...build(2000, 0), created: iso(Date.now()), status: 'running' }); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createAppveyorApi, ORIGIN };
