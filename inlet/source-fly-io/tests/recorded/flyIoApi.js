'use strict';
// Recorded Fly.io Machines API for the tests, written by hand in the shape of
// Fly.io's Machines API reference (fly.io/docs/machines/api); NOT captured from
// a real organization. Every name in it is made up.
//
// Token in the Authorization header (FlyV1 ... as it is, other tokens as
// Bearer) on https://api.machines.dev/v1. Apps answer { total_apps, apps };
// machines and volumes are plain arrays. Errors are { error }; one 429.

const ORIGIN = 'https://api.machines.dev';
const KEY = 'FlyV1 fm2_recorded_token';

const createFlyIoApi = () => {
  let calls = 0;
  const apps = [{ id: 'k6p8o2r1q3x5', name: 'tea-web', machine_count: 2, network: 'default' }, { id: 'm1n2b3v4c5x6', name: 'tea-worker', machine_count: 0, network: 'default' }];
  const machine = (id, state, region) => ({ id, name: `m-${id}`, state, region, instance_id: `01H${id}`, private_ip: 'fdaa:0:1:a7b::2', image_ref: { registry: 'registry.fly.io', repository: 'tea-web', tag: 'deployment-01', digest: 'sha256:abc' }, config: { guest: { cpu_kind: 'shared', cpus: 1, memory_mb: 256 } }, created_at: '2026-01-10T10:00:00Z', updated_at: '2026-02-10T10:00:00Z' });
  const machines = { 'tea-web': [machine('3d8d9e1f2a', 'started', 'ams'), machine('4e9e0f2a3b', 'stopped', 'fra')], 'tea-worker': [] };
  const volumes = { 'tea-web': [{ id: 'vol_4y5n1kv03vpnz0qr', name: 'data', state: 'created', size_gb: 3, region: 'ams', zone: 'b2fc', encrypted: true, attached_machine_id: '3d8d9e1f2a', created_at: '2026-01-10T10:00:00Z' }], 'tea-worker': [] };
  const handler = (req) => {
    if (req.headers.authorization !== KEY) return { status: 401, json: { error: 'token validation error' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'rate limit exceeded' } };
    if (req.path === '/v1/apps') return req.query.get('org_slug') === 'acme-tea' ? { json: { total_apps: apps.length, apps } } : { status: 404, json: { error: 'organization not found' } };
    let m = req.path.match(/^\/v1\/apps\/([a-z-]+)\/machines$/);
    if (m && machines[m[1]]) return { json: machines[m[1]] };
    m = req.path.match(/^\/v1\/apps\/([a-z-]+)\/volumes$/);
    if (m && volumes[m[1]]) return { json: volumes[m[1]] };
    return { status: 404, json: { error: 'not found' } };
  };
  return { key: KEY, handler, advance: () => machines['tea-worker'].push(machine('5f0f1a3b4c', 'started', 'ams')) };
};

module.exports = { createFlyIoApi, ORIGIN };
