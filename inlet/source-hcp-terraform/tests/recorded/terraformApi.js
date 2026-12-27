'use strict';
// Recorded HCP Terraform API v2 for the tests, written by hand in the shape of
// HashiCorp's API documentation (developer.hashicorp.com/terraform/cloud-docs/api-docs);
// NOT captured from a real organization. Every name in it is made up.
//
// Authorization: Bearer <token>. Answers are JSON:API: { data: [{ id, type,
// attributes, relationships }], links: { next }, meta: { pagination } }, paged
// with page[number] and page[size] (100 at most). Errors are { errors: [{ status, title, detail }] }.

const ORIGIN = 'https://app.terraform.io';
const TOKEN = 'abc123.atlasv1.example0000000000000000';
const HOUR = 3600 * 1000;

const createTerraformApi = () => {
  let calls = 0;
  const T0 = Date.now() - 40 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const rel = (type, id) => ({ data: id ? { id, type } : null });
  const ws = (k) => ({ id: `ws-${k}`, type: 'workspaces', attributes: { name: `infra-${k}`, description: null, 'execution-mode': 'remote', 'terraform-version': '1.9.5', 'auto-apply': k === 0, locked: false, 'resource-count': k * 3, 'working-directory': '', source: 'tfe-ui', 'created-at': iso(T0 + k * HOUR), 'updated-at': iso(T0 + (k + 1) * HOUR), 'latest-change-at': iso(T0 + (k + 2) * HOUR), 'vcs-repo': k % 2 ? null : { identifier: `acme/infra-${k}`, branch: '' }, 'tag-names': ['prod'] }, relationships: { project: rel('projects', 'prj-1'), 'current-run': rel('runs', k < 2 ? `run-${k}-0` : null) } });
  const run = (w, j) => ({ id: `run-${w}-${j}`, type: 'runs', attributes: { status: j === 1 ? 'errored' : 'applied', message: 'Triggered via UI', source: 'tfe-ui', 'trigger-reason': 'manual', 'is-destroy': false, 'has-changes': true, 'plan-only': false, 'auto-apply': false, 'created-at': iso(T0 + (w + j) * HOUR), 'status-timestamps': j === 1 ? { 'errored-at': iso(T0 + 5 * HOUR) } : { 'applied-at': iso(T0 + 6 * HOUR) } }, relationships: { workspace: rel('workspaces', `ws-${w}`), 'created-by': rel('users', 'user-1'), 'configuration-version': rel('configuration-versions', 'cv-1') } });
  const data = {
    org: { id: 'acme', type: 'organizations', attributes: { name: 'acme', email: 'ops@example.com' } },
    workspaces: Array.from({ length: 105 }, (_, k) => ws(k)),
    projects: [{ id: 'prj-1', type: 'projects', attributes: { name: 'Default Project', description: null, 'workspace-count': 105, 'team-count': 1, 'created-at': iso(T0) } }],
    teams: [{ id: 'team-1', type: 'teams', attributes: { name: 'owners', 'users-count': 2, visibility: 'secret', 'sso-team-id': null, 'organization-access': { 'manage-workspaces': true } } }],
    'organization-memberships': [1, 2].map((k) => ({ id: `ou-${k}`, type: 'organization-memberships', attributes: { status: 'active', email: `user${k}@example.com`, 'created-at': iso(T0) }, relationships: { user: rel('users', `user-${k}`), teams: { data: [{ id: 'team-1', type: 'teams' }] } } })),
    'agent-pools': [{ id: 'apool-1', type: 'agent-pools', attributes: { name: 'on-prem', 'organization-scoped': true, 'agent-count': 2, 'created-at': iso(T0) } }],
  };
  const page = (req, all) => {
    const size = Math.min(Number(req.query.get('page[size]') || 20), 100);
    const number = Number(req.query.get('page[number]') || 1);
    const last = Math.max(1, Math.ceil(all.length / size));
    const next = number < last ? `${ORIGIN}${req.path}?page%5Bnumber%5D=${number + 1}&page%5Bsize%5D=${size}` : null;
    return { json: { data: all.slice((number - 1) * size, number * size), links: { next }, meta: { pagination: { 'current-page': number, 'total-pages': last, 'total-count': all.length } } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: [{ status: '401', title: 'unauthorized' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: '429', title: 'Too many requests' }] } };
    if (req.path === '/api/v2/organizations/acme') return { json: { data: data.org } };
    let m = req.path.match(/^\/api\/v2\/organizations\/acme\/([\w-]+)$/);
    if (m && data[m[1]]) return page(req, data[m[1]]);
    m = req.path.match(/^\/api\/v2\/workspaces\/ws-(\d+)\/runs$/);
    if (m) return page(req, Number(m[1]) < 2 ? [run(m[1], 0), run(m[1], 1)] : []);
    return { status: 404, json: { errors: [{ status: '404', title: 'not found' }] } };
  };
  const advance = () => {
    data.workspaces[1] = { ...data.workspaces[1], attributes: { ...data.workspaces[1].attributes, name: 'infra-renamed' } };
    data.teams.push({ id: 'team-2', type: 'teams', attributes: { name: 'readers', 'users-count': 0, visibility: 'organization', 'sso-team-id': null, 'organization-access': {} } });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createTerraformApi, ORIGIN };
