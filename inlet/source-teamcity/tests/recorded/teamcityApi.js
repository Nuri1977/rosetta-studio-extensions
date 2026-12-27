'use strict';
// Recorded TeamCity REST API for the tests, written by hand in the shape of
// TeamCity's REST API documentation (jetbrains.com/help/teamcity/rest);
// NOT captured from a real server. Every name and ID in it is made up.
//
// Bearer access token. Lists come in { count, <item>: [...] }; builds come
// newest first, filtered by a locator (count, start, sinceDate, state) and
// paged by nextHref. Times are yyyyMMddTHHmmss+hhmm, as TeamCity writes them.

const ORIGIN = 'https://teamcity.example.com';
const KEY = 'tc_recorded';

const createTeamcityApi = () => {
  let calls = 0;
  const base = Date.UTC(2026, 9, 1, 8);
  const tc = (ms) => `${new Date(ms).toISOString().slice(0, 19).replace(/[-:]/g, '')}+0000`;
  const parseTc = (s) => Date.parse(s.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})([+-]\d{2})(\d{2})$/, '$1-$2-$3T$4:$5:$6$7:$8'));
  const build = (k) => ({ id: 1000 + k, buildTypeId: k % 2 ? 'Web_Build' : 'Web_Test', number: String(k), status: k % 5 ? 'SUCCESS' : 'FAILURE', state: 'finished', branchName: 'main', defaultBranch: true, personal: false, composite: false, failedToStart: false, statusText: k % 5 ? 'Tests passed: 120' : 'Tests failed: 2', queuedDate: tc(base + k * 3600000 - 60000), startDate: tc(base + k * 3600000), finishDate: tc(base + k * 3600000 + 600000), href: `/app/rest/builds/id:${1000 + k}`, webUrl: `${ORIGIN}/buildConfiguration/Web_Build/${1000 + k}`, agent: { id: 1, name: 'agent-1' }, triggered: { type: 'vcs', date: tc(base + k * 3600000 - 60000), user: k % 3 ? undefined : { username: 'dev' } } });
  const builds = Array.from({ length: 101 }, (_, k) => build(k + 1));
  const projects = [{ id: '_Root', name: '<Root project>', description: 'Contains all other projects', archived: false, webUrl: `${ORIGIN}/project/_Root` }, { id: 'Web', name: 'Web', parentProjectId: '_Root', archived: false, webUrl: `${ORIGIN}/project/Web` }];
  const buildTypes = [{ id: 'Web_Build', name: 'Build', projectId: 'Web', projectName: 'Web', paused: false, webUrl: `${ORIGIN}/buildConfiguration/Web_Build` }, { id: 'Web_Test', name: 'Test', projectId: 'Web', projectName: 'Web', paused: true, webUrl: `${ORIGIN}/buildConfiguration/Web_Test` }];
  const agents = [{ id: 1, name: 'agent-1', typeId: 1, connected: true, enabled: true, authorized: true, uptodate: true, ip: '10.0.0.7', webUrl: `${ORIGIN}/agentDetails.html?id=1`, pool: { id: 0, name: 'Default' } }];
  const users = [{ id: 1, username: 'admin', name: 'Admin', email: 'admin@example.com', lastLogin: tc(base) }, { id: 2, username: 'dev', name: 'Dev', email: 'dev@example.com' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, headers: { 'content-type': 'text/plain' }, body: 'Authentication required' };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, body: 'Server is starting' };
    if (req.path === '/app/rest/server') return { json: { version: '2025.07.1 (build 197398)', versionMajor: 2025, buildNumber: '197398' } };
    if (req.path === '/app/rest/projects') return { json: { count: projects.length, project: projects } };
    if (req.path === '/app/rest/buildTypes') return { json: { count: buildTypes.length, buildType: buildTypes } };
    if (req.path === '/app/rest/agents') return { json: { count: agents.length, agent: agents } };
    if (req.path === '/app/rest/users') return { json: { count: users.length, user: users } };
    if (req.path === '/app/rest/builds') {
      const loc = Object.fromEntries((req.query.get('locator') || '').split(',').filter(Boolean).map((p) => [p.slice(0, p.indexOf(':')), p.slice(p.indexOf(':') + 1)]));
      if (loc.defaultFilter !== 'false' || loc.state !== 'finished') return { status: 400, body: 'unexpected locator' };
      const since = loc.sinceDate ? parseTc(loc.sinceDate) : -Infinity;
      if (Number.isNaN(since)) return { status: 400, body: `Bad date: ${loc.sinceDate}` };
      const count = Number(loc.count || 100); const start = Number(loc.start || 0);
      const rows = builds.filter((b) => parseTc(b.startDate) > since).sort((a, b) => b.id - a.id);
      const out = rows.slice(start, start + count);
      const more = rows.length > start + count;
      const nextLoc = `defaultFilter:false,state:finished,count:${count},start:${start + count}${loc.sinceDate ? `,sinceDate:${loc.sinceDate}` : ''}`;
      return { json: { count: out.length, ...(more ? { nextHref: `/app/rest/builds?locator=${encodeURIComponent(nextLoc)}&fields=${encodeURIComponent(req.query.get('fields') || '')}` } : {}), build: out } };
    }
    return { status: 404, body: 'Not found' };
  };
  const advance = () => { builds.push(build(102)); users.push({ id: 3, username: 'new', name: 'New', email: 'new@example.com' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createTeamcityApi, ORIGIN };
