'use strict';
// Recorded Scaleway API for the tests, written by hand in the shape of
// Scaleway's API reference (www.scaleway.com/en/developers/api); NOT captured
// from a real account. Every name and number in it is made up.
//
// Secret key in X-Auth-Token on https://api.scaleway.com. Lists take page and
// page_size (per_page for Instance) and answer { <items>, total_count }.
// Errors are { message, type }; one 429.

const ORIGIN = 'https://api.scaleway.com';
const KEY = '11111111-2222-4333-8444-recordedkey0';
const ORG = 'b0b0b0b0-0000-4000-8000-000000000001';
const PROJ = 'b0b0b0b0-0000-4000-8000-000000000002';

const createScalewayApi = () => {
  let calls = 0;
  const projects = [{ id: PROJ, name: 'default', organization_id: ORG, description: '', created_at: '2026-01-02T10:00:00Z', updated_at: '2026-01-02T10:00:00Z' }];
  const servers = { 'fr-par-1': [], 'nl-ams-1': [] };
  const add = (zone, k) => servers[zone].push({ id: `5a5a5a5a-0000-4000-8000-${String(k).padStart(12, '0')}`, name: `web-${k}`, zone, project: PROJ, organization: ORG, commercial_type: k % 2 ? 'DEV1-S' : 'PLAY2-PICO', state: k % 9 === 0 ? 'stopped' : 'running', hostname: `web-${k}`, arch: 'x86_64', boot_type: 'local', dynamic_ip_required: true, tags: ['web'], image: { id: 'img-1', name: 'Ubuntu 24.04' }, public_ips: [{ address: `51.15.0.${k % 250}` }], private_ip: null, security_group: { id: 'sg-1', name: 'Default' }, creation_date: '2026-01-03T10:00:00.000000+00:00', modification_date: '2026-01-04T10:00:00.000000+00:00' });
  for (let k = 0; k < 130; k += 1) add('fr-par-1', k);
  add('nl-ams-1', 500);
  const clusters = { 'fr-par': [{ id: 'c1c1c1c1-0000-4000-8000-000000000001', name: 'prod', region: 'fr-par', project_id: PROJ, organization_id: ORG, type: 'kapsule', status: 'ready', version: '1.31.2', cni: 'cilium', cluster_url: 'https://c1.api.k8s.fr-par.scw.cloud:6443', tags: [], created_at: '2026-01-05T10:00:00Z', updated_at: '2026-01-06T10:00:00Z' }] };
  const instances = { 'nl-ams': [{ id: 'd1d1d1d1-0000-4000-8000-000000000001', name: 'orders-db', region: 'nl-ams', project_id: PROJ, organization_id: ORG, status: 'ready', engine: 'PostgreSQL-16', node_type: 'db-dev-s', is_ha_cluster: false, volume: { type: 'sbs_5k', size: 10000000000 }, tags: ['orders'], created_at: '2026-01-07T10:00:00Z' }] };
  const page = (list, key, size, p) => ({ json: { [key]: list.slice((p - 1) * size, p * size), total_count: list.length } });
  const handler = (req) => {
    if (req.headers['x-auth-token'] !== KEY) return { status: 401, json: { message: 'authentication is denied', method: 'api_key', reason: 'invalid_argument', type: 'denied_authentication' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'quota exceeded', type: 'too_many_requests' } };
    const p = Number(req.query.get('page') || 1);
    const size = Number(req.query.get('page_size') || req.query.get('per_page') || 50);
    let m;
    if (req.path === '/account/v3/projects') return page(projects, 'projects', size, p);
    if ((m = req.path.match(/^\/instance\/v1\/zones\/([^/]+)\/servers$/))) return page(servers[m[1]] || [], 'servers', size, p);
    if ((m = req.path.match(/^\/k8s\/v1\/regions\/([^/]+)\/clusters$/))) return page(clusters[m[1]] || [], 'clusters', size, p);
    if ((m = req.path.match(/^\/rdb\/v1\/regions\/([^/]+)\/instances$/))) return page(instances[m[1]] || [], 'instances', size, p);
    return { status: 404, json: { message: 'resource is not found', type: 'not_found' } };
  };
  return { key: KEY, handler, advance: () => add('fr-par-1', 130) };
};

module.exports = { createScalewayApi, ORIGIN };
