'use strict';
// Recorded Pulumi Cloud REST API for the tests, written by hand in the shape
// of Pulumi's Cloud REST API reference (pulumi.com/docs/reference/cloud-rest-api);
// NOT captured from a real organization. Every name in it is made up.
//
// Authorization: token <access token> and accept: application/vnd.pulumi+8 on
// https://api.pulumi.com/api. Stacks and members answer with a
// continuationToken; stack updates with page, pageSize, itemsPerPage and
// total; teams in one answer. Errors are { code, message }; one 429.

const ORIGIN = 'https://api.pulumi.com';
const KEY = 'pul-recorded-token';
const ORG = 'acme';
const HOUR = 3600;

const createPulumiApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 900 * HOUR;
  const stacks = [];
  const addStack = (project, stack, k) => stacks.push({ orgName: ORG, projectName: project, stackName: stack, lastUpdate: T0 + k * HOUR, resourceCount: 10 * k });
  addStack('network', 'dev', 1); addStack('network', 'prod', 2); addStack('web', 'prod', 3);
  const updates = {};
  const addUpdate = (key, v) => {
    updates[key] = updates[key] || [];
    updates[key].unshift({ info: { kind: 'update', startTime: T0 + v * HOUR, message: `Deploy ${v}`, environment: { 'git.head': `abc${v}` }, config: {}, result: v === 2 ? 'failed' : 'succeeded', endTime: T0 + v * HOUR + 120, version: v, resourceChanges: { create: 1, same: 9 } }, updateID: `upd-${key}-${v}`, githubCommitInfo: null, version: v, latestVersion: v, requestedBy: { name: 'Jo Example', githubLogin: 'jo-example', avatarUrl: '' } });
  };
  for (let v = 1; v <= 120; v += 1) addUpdate('network/prod', v);
  addUpdate('network/dev', 1); addUpdate('web/prod', 1); addUpdate('web/prod', 2);
  const members = [{ role: 'admin', user: { name: 'Jo Example', githubLogin: 'jo-example', avatarUrl: '', email: 'jo@acme.example' }, created: '2025-01-02T03:04:05.000Z', knownToPulumi: true, virtualAdmin: false }, { role: 'member', user: { name: 'Sam Example', githubLogin: 'sam-example', avatarUrl: '', email: 'sam@acme.example' }, created: '2025-03-04T05:06:07.000Z', knownToPulumi: true, virtualAdmin: false }];
  const teams = [{ kind: 'pulumi', name: 'platform', displayName: 'Platform', description: 'Runs the platform', userRole: 'admin' }];
  const byToken = (key, rows, q) => {
    const start = q.get('continuationToken') ? Number(q.get('continuationToken').split('-')[1]) : 0;
    const end = start + 2;
    return { json: { [key]: rows.slice(start, end), continuationToken: end < rows.length ? `ct-${end}` : undefined } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `token ${KEY}`) return { status: 401, json: { code: 401, message: 'Unauthorized: No credentials provided or are invalid.' } };
    if (req.headers.accept !== 'application/vnd.pulumi+8') return { status: 406, json: { code: 406, message: 'Not acceptable' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 429, message: 'Too many requests' } };
    if (req.path === '/api/user/stacks') return req.query.get('organization') === ORG ? byToken('stacks', stacks, req.query) : { json: { stacks: [] } };
    if (req.path === `/api/orgs/${ORG}/members`) return byToken('members', members, req.query);
    if (req.path === `/api/orgs/${ORG}/teams`) return { json: { teams } };
    const m = req.path.match(/^\/api\/stacks\/acme\/([^/]+)\/([^/]+)\/updates$/);
    if (m && updates[`${m[1]}/${m[2]}`]) {
      const rows = updates[`${m[1]}/${m[2]}`];
      const size = Number(req.query.get('pageSize') || 10);
      const p = Number(req.query.get('page') || 1);
      return { json: { updates: rows.slice((p - 1) * size, p * size), itemsPerPage: size, total: rows.length } };
    }
    return { status: 404, json: { code: 404, message: 'Not found' } };
  };
  const advance = () => { addStack('web', 'staging', 4); addUpdate('web/staging', 1); };
  return { key: KEY, org: ORG, handler, advance };
};

module.exports = { createPulumiApi, ORIGIN };
