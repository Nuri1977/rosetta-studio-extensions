'use strict';
// Recorded OneDev REST API for the tests, written by hand in the shape of
// OneDev's REST API help (/~help/api); NOT captured from a real server. Every
// project, issue and build in it is made up.
//
// Basic sign-in with a user name and access token on /~api/…. Lists page with
// offset and count (at most 100) and answer plain arrays; dates are epoch
// milliseconds.

const ORIGIN = 'https://onedev.example.com';
const USER = 'inlet';
const TOKEN = 'od_recorded_token';
const D0 = Date.parse('2026-12-01T00:00:00Z');

const createOneDevApi = () => {
  let calls = 0;
  const seen = [];
  const projects = [{ id: 1, name: 'platform', key: 'PLAT', path: 'platform', description: 'Core services', parentId: null, forkedFromId: null, createDate: D0, codeManagement: true, issueManagement: true, timeTracking: false }, { id: 2, name: 'web', key: 'WEB', path: 'platform/web', description: '', parentId: 1, forkedFromId: null, createDate: D0 + 86400000, codeManagement: true, issueManagement: true, timeTracking: true }];
  const issue = (k) => ({ id: k, number: k, projectId: k % 2 ? 1 : 2, title: `Issue ${k}`, description: k % 5 ? null : 'Steps to reproduce', state: k % 4 ? 'Open' : 'Closed', confidential: false, submitterId: 1, submitDate: D0 + k * 3600000, voteCount: k % 3, commentCount: k % 7, lastActivity: { userId: 1, description: 'changed state', date: D0 + k * 3600000 + 60000 }, uuid: `iss-${k}`, estimatedTime: 0, spentTime: 0, progress: -1 });
  const issues = Array.from({ length: 230 }, (_, i) => issue(i + 1));
  const pulls = [{ id: 1, number: 1, targetProjectId: 1, sourceProjectId: 1, title: 'Add health check', description: null, status: 'OPEN', targetBranch: 'main', sourceBranch: 'health', mergeStrategy: 'CREATE_MERGE_COMMIT_IF_NECESSARY', submitterId: 1, submitDate: D0 + 1000, baseCommitHash: 'a1b2c3', commentCount: 2, lastActivity: { userId: 1, description: 'commented', date: D0 + 5000 }, closeInfo: null }];
  const builds = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, number: i + 1, projectId: 1, jobName: i % 2 ? 'ci' : 'release', status: 'SUCCESSFUL', version: `1.0.${i}`, refName: 'refs/heads/main', commitHash: `c${i}`, submitterId: 1, submitDate: D0 + i * 60000, pendingDate: D0 + i * 60000 + 1000, runningDate: D0 + i * 60000 + 2000, finishDate: D0 + i * 60000 + 120000, paused: false, agentId: 3 }));
  const users = [{ id: 1, name: 'inlet', fullName: 'Inlet Reader', guest: false, disabled: false, serviceAccount: false }, { id: 2, name: 'ana', fullName: 'Ana Lee', guest: false, disabled: false, serviceAccount: false }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${TOKEN}`).toString('base64')}`) return { status: 401, json: { message: 'Invalid credentials' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { message: 'busy' } };
    const offset = Number(req.query.get('offset') || 0);
    const count = Number(req.query.get('count') || 0);
    if (req.path !== '/~api/users/me' && (!req.query.has('count') || count > 100)) return { status: 400, json: { message: 'Count should not exceed 100' } };
    const list = (rows) => ({ json: rows.slice(offset, offset + count) });
    if (req.path === '/~api/issues') seen.push(req.query.get('query'));
    switch (req.path) {
      case '/~api/users/me': return { json: users[0] };
      case '/~api/projects': return list(projects);
      case '/~api/issues': return list(req.query.get('query') === '"State" is "Open"' ? issues.filter((i) => i.state === 'Open') : issues);
      case '/~api/pulls': return list(pulls);
      case '/~api/builds': return list(builds);
      case '/~api/users': return list(users);
      default: return { status: 404, json: { message: 'Not Found' } };
    }
  };
  const advance = () => { issues.push(issue(233)); issues[0].state = 'Closed'; pulls[0].status = 'MERGED'; pulls[0].closeInfo = { userId: 1, date: D0 + 9000, status: 'MERGED' }; };
  return { handler, user: USER, token: TOKEN, advance, seen };
};

module.exports = { createOneDevApi, ORIGIN };
