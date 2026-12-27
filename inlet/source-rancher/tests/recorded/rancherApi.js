'use strict';
// Recorded Rancher v3 API for the tests, written by hand in the shape of
// Rancher's API documentation (ranchermanager.docs.rancher.com, API section,
// and the browsable /v3); NOT captured from a real server. Every name in it is
// made up.
//
// Bearer token-xxxxx:secret. Lists answer { type: 'collection', data,
// pagination: { limit, total, next } }, next being a full address.

const ORIGIN = 'https://rancher.example.com';
const TOKEN = 'token-rec01:recordedsecret';

const createRancherApi = () => {
  let calls = 0;
  const node = (k, c) => ({ id: `${c}:m-${k}`, type: 'node', clusterId: c, nodeName: `node-${k}`, hostname: `node-${k}`, ipAddress: `10.0.0.${k}`, state: 'active', controlPlane: k === 1, etcd: k === 1, worker: true, info: { os: { operatingSystem: 'Ubuntu 22.04.4 LTS' }, kubernetes: { kubeletVersion: 'v1.30.4+rke2r1' } }, capacity: { cpu: '4', memory: '16Gi', pods: '110' }, labels: {}, created: '2026-12-01T10:00:00Z' });
  const data = {
    '/v3/clusters': [{ id: 'local', type: 'cluster', name: 'local', description: '', state: 'active', transitioning: 'no', provider: 'rke2', driver: 'rke2', version: { gitVersion: 'v1.30.4+rke2r1' }, nodeCount: 3, capacity: { cpu: '12' }, allocatable: { cpu: '12' }, requested: { cpu: '3' }, labels: {}, created: '2026-11-01T10:00:00Z' }, { id: 'c-abc12', type: 'cluster', name: 'edge', description: 'Shops', state: 'provisioning', transitioning: 'yes', provider: 'k3s', driver: 'imported', version: { gitVersion: 'v1.29.8+k3s1' }, nodeCount: 1, capacity: {}, allocatable: {}, requested: {}, labels: { env: 'edge' }, created: '2026-12-10T10:00:00Z' }],
    '/v3/nodes': Array.from({ length: 3 }, (_, i) => node(i + 1, 'local')),
    '/v3/projects': [{ id: 'local:p-1', name: 'System', description: '', clusterId: 'local', state: 'active', created: '2026-11-01T10:00:00Z' }, { id: 'local:p-2', name: 'Default', description: '', clusterId: 'local', state: 'active', created: '2026-11-01T10:00:00Z' }],
    '/v3/users': [{ id: 'user-1', username: 'admin', name: 'Default Admin', description: '', enabled: true, state: 'active', principalIds: ['local://user-1'], created: '2026-11-01T10:00:00Z' }, ...Array.from({ length: 4 }, (_, i) => ({ id: `u-${i + 2}`, username: `dev${i + 2}`, name: `Dev ${i + 2}`, description: '', enabled: true, state: 'active', principalIds: [`local://u-${i + 2}`], created: '2026-12-01T10:00:00Z' }))],
    '/v3/globalRoleBindings': [{ id: 'grb-1', globalRoleId: 'admin', userId: 'user-1', groupPrincipalId: '', created: '2026-11-01T10:00:00Z' }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { type: 'error', status: '401', message: 'must authenticate' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { type: 'error', status: '429', message: 'too many requests' } };
    let rows = data[req.path];
    if (!rows) return { status: 404, json: { type: 'error', status: '404', message: 'not found' } };
    if (req.path === '/v3/users' && req.query.get('me') === 'true') rows = rows.slice(0, 1);
    // A small page size, so the test reads users over two pages.
    const limit = req.path === '/v3/users' ? 3 : Number(req.query.get('limit') || 100);
    const marker = Number(req.query.get('marker') || 0);
    const next = marker + limit < rows.length ? `${ORIGIN}${req.path}?limit=${limit}&marker=${marker + limit}` : undefined;
    return { json: { type: 'collection', resourceType: req.path.slice(4), data: rows.slice(marker, marker + limit), pagination: { limit, total: rows.length, ...(next ? { next } : {}) } } };
  };
  const advance = () => { data['/v3/clusters'][1].state = 'active'; data['/v3/nodes'].push(node(4, 'c-abc12')); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createRancherApi, ORIGIN };
