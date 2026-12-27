'use strict';
// Recorded env0 REST API for the tests, written by hand in the shape of
// env0's API documentation (docs.env0.com/reference); NOT captured from a
// real account. Every name in it is made up.
//
// HTTP basic auth (API key ID and secret) on api.env0.com. Answers are bare
// JSON lists; projects, environments and blueprints take organizationId,
// environments also limit and offset. One 429 on the way.

const ORIGIN = 'https://api.env0.com';
const ID = 'env0_recorded_id';
const SECRET = 'env0_recorded_secret';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createEnv0Api = () => {
  let calls = 0;
  const orgs = [1, 2].map((k) => ({ id: `org-${k}`, name: `Org ${k}`, description: null, photoUrl: null, isSelfHostedK8s: false, createdAt: iso(T0), updatedAt: iso(T0) }));
  const projects = { 'org-1': [1, 2].map((k) => ({ id: `proj-${k}`, name: `Project ${k}`, description: '', organizationId: 'org-1', parentProjectId: k === 2 ? 'proj-1' : null, isArchived: false, createdBy: 'user-1', createdAt: iso(T0), updatedAt: iso(T0) })), 'org-2': [] };
  const envs = { 'org-1': [], 'org-2': [] };
  const addEnv = (o, k) => envs[o].push({ id: `env-${o}-${k}`, name: `env-${k}`, projectId: 'proj-1', organizationId: o, status: k % 5 ? 'ACTIVE' : 'INACTIVE', workspaceName: `ws-${k}`, userId: 'user-1', requiresApproval: k % 2 === 0, continuousDeployment: true, pullRequestPlanDeployments: false, isArchived: k % 5 === 0, lifespanEndAt: null, latestDeploymentLog: { status: 'SUCCESS', type: 'deploy', startedAt: iso(T0), finishedAt: iso(T0 + 60000) }, createdAt: iso(T0), updatedAt: iso(T0) });
  for (let k = 0; k < 130; k += 1) addEnv('org-1', k);
  addEnv('org-2', 0);
  const blueprints = { 'org-1': [{ id: 'tpl-1', name: 'VPC', description: null, type: 'terraform', repository: 'https://git.example/infra', path: 'vpc', revision: 'main', terraformVersion: '1.9.0', projectIds: ['proj-1', 'proj-2'], organizationId: 'org-1', isDeleted: false, createdAt: iso(T0), updatedAt: iso(T0) }], 'org-2': [] };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${ID}:${SECRET}`).toString('base64')}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Requests' } };
    const o = req.query.get('organizationId');
    if (req.path === '/organizations') return { json: orgs };
    const map = { '/projects': projects, '/environments': envs, '/blueprints': blueprints }[req.path];
    if (!map) return { status: 404, json: { message: 'Not found' } };
    if (!map[o]) return { status: 400, json: { message: 'organizationId is required' } };
    if (req.path !== '/environments') return { json: map[o] };
    const off = Number(req.query.get('offset') || 0);
    return { json: map[o].slice(off, off + Number(req.query.get('limit') || 50)) };
  };
  return { id: ID, secret: SECRET, handler, advance: () => { addEnv('org-2', 1); projects['org-1'][0].name = 'Project 1, renamed'; } };
};

module.exports = { createEnv0Api, ORIGIN };
