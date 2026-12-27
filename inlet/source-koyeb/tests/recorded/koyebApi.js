'use strict';
// Recorded Koyeb API (v1) for the tests, written by hand in the shape of
// Koyeb's API reference (www.koyeb.com/docs/reference/api); NOT captured from
// a real account. Every name in it is made up.
//
// Bearer token on https://app.koyeb.com/v1. Lists answer { <list>: [...],
// limit, offset, count } and take limit and offset. Errors are
// { status, code, message }; one 429 on the way.

const ORIGIN = 'https://app.koyeb.com';
const TOKEN = 'KOYEBTOKEN1';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString();

const createKoyebApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * DAY;
  const org = 'org-1';
  const apps = ['a1', 'a2'].map((id) => ({ id, name: `app-${id}`, organization_id: org, status: 'HEALTHY', messages: [], domains: [{ id: `d-${id}`, name: `app-${id}-acme.koyeb.app` }], created_at: iso(T0), updated_at: iso(T0), started_at: iso(T0), succeeded_at: iso(T0), paused_at: '0001-01-01T00:00:00Z', resumed_at: null, terminated_at: null }));
  const services = [{ id: 's1', name: 'web', type: 'WEB', organization_id: org, app_id: 'a1', status: 'HEALTHY', messages: [], version: '3', active_deployment_id: 'dp1', latest_deployment_id: 'dp1', created_at: iso(T0), updated_at: iso(T0) }];
  const deployments = [];
  const addDeployment = (t) => deployments.unshift({ id: `dp${deployments.length + 1}`, organization_id: org, app_id: 'a1', service_id: 's1', parent_id: '', child_id: '', status: 'HEALTHY', messages: ['Deployed'], definition: { name: 'web', type: 'WEB', regions: ['fra'], instance_types: [{ type: 'nano' }] }, version: String(deployments.length + 1), deployment_group: 'prod', created_at: iso(t), updated_at: iso(t), allocated_at: iso(t), started_at: iso(t), succeeded_at: iso(t), terminated_at: null });
  for (let k = 0; k < 120; k += 1) addDeployment(T0 + k * 3600000);
  const instances = [{ id: 'i1', organization_id: org, app_id: 'a1', service_id: 's1', regional_deployment_id: 'rd1', allocation_id: 'al1', type: 'nano', replica_index: 0, region: 'fra', datacenter: 'fra1', status: 'HEALTHY', messages: [], created_at: iso(T0), updated_at: iso(T0), started_at: iso(T0), succeeded_at: iso(T0), terminated_at: null }];
  const domains = [{ id: 'd-a1', name: 'app-a1-acme.koyeb.app', organization_id: org, app_id: 'a1', status: 'ACTIVE', type: 'AUTOASSIGNED', deployment_group: 'prod', intended_cname: '', messages: [], version: '1', verified_at: iso(T0), created_at: iso(T0), updated_at: iso(T0) }];
  const secrets = [{ id: 'sec1', name: 'DATABASE_URL', organization_id: org, type: 'SIMPLE', created_at: iso(T0), updated_at: iso(T0) }];
  const lists = { apps, services, deployments, instances, domains, secrets };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { status: 401, code: 'unauthenticated', message: 'Invalid credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, code: 'rate_limited', message: 'Too many requests' } };
    if (req.path === '/v1/account/profile') return { json: { user: { id: 'u1', email: 'pat@example.com', name: 'Pat Doe' } } };
    const key = req.path.replace('/v1/', '');
    const l = lists[key];
    if (!l) return { status: 404, json: { status: 404, code: 'not_found', message: 'Not found' } };
    const limit = Math.min(Number(req.query.get('limit') || 10), 100);
    const offset = Number(req.query.get('offset') || 0);
    return { json: { [key]: l.slice(offset, offset + limit), limit, offset, count: l.length } };
  };
  return { token: TOKEN, handler, advance: () => addDeployment(Date.now() - 1000) };
};

module.exports = { createKoyebApi, ORIGIN };
