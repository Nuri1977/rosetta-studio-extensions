'use strict';
// Recorded Northflank API v1 for the tests, written by hand in the shape of
// Northflank's API documentation (northflank.com/docs/v1/api); NOT captured
// from a real account. Every name and ID in it is made up.
//
// Bearer token. Lists page with per_page and cursor; answers are
// { data: { <kind>: [...] }, pagination: { hasNextPage, cursor, count } }.
// Errors are { error: { status, message } }.

const ORIGIN = 'https://api.northflank.com';
const KEY = 'nf_recorded';

const createNorthflankApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00.000Z`;
  const projects = Array.from({ length: 101 }, (_, k) => ({ id: `project-${k + 1}`, name: `Project ${k + 1}`, description: k ? '' : 'Main project' }));
  const services = { 'project-1': [{ id: 'api', name: 'api', description: 'API server', serviceType: 'combined', disabledCI: false, disabledCD: false, status: { build: { status: 'SUCCESS', lastTransitionTime: t(3) }, deployment: { status: 'COMPLETED', reason: 'DEPLOYING', lastTransitionTime: t(4) } } }] };
  const jobs = { 'project-1': [{ id: 'nightly', appId: '/acme/project-1/nightly', name: 'nightly', description: 'Nightly job', jobType: 'cron' }] };
  const addons = { 'project-1': [{ id: 'db', name: 'db', description: 'Postgres', spec: { type: 'postgres', config: { versionTag: '16' } }, status: 'running', tags: ['prod'] }] };
  const page = (kind, list, req) => {
    const lim = Number(req.query.get('per_page') || 50); const from = Number(req.query.get('cursor') || 0);
    const items = list.slice(from, from + lim); const more = from + lim < list.length;
    return { data: { [kind]: items }, pagination: { hasNextPage: more, cursor: more ? String(from + lim) : null, count: items.length } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: { status: 401, message: 'Unauthorized' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { status: 429, message: 'Too many requests' } } };
    if (req.path === '/v1/projects') return { json: page('projects', projects, req) };
    const m = req.path.match(/^\/v1\/projects\/([\w-]+)\/(services|jobs|addons)$/);
    if (m) return { json: page(m[2], ({ services, jobs, addons }[m[2]])[m[1]] || [], req) };
    return { status: 404, json: { error: { status: 404, message: 'Not found' } } };
  };
  const advance = () => { projects.push({ id: 'project-102', name: 'Project 102', description: '' }); services['project-1'].push({ id: 'web', name: 'web', description: '', serviceType: 'deployment', disabledCI: true, disabledCD: false, status: { deployment: { status: 'IN_PROGRESS', lastTransitionTime: t(6) } } }); };
  return { handler, key: KEY, advance };
};

module.exports = { createNorthflankApi, ORIGIN };
