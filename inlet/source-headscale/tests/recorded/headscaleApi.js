'use strict';
// Recorded Headscale REST API (/api/v1) for the tests, written by hand in the
// shape of Headscale's API documentation and OpenAPI file (headscale.net);
// NOT captured from a real server. Every name, key and ID in it is made up.
//
// Bearer API key. Lists come whole, wrapped in an object (nodes, users,
// apiKeys, preAuthKeys). IDs are uint64 numbers written as text.

const ORIGIN = 'https://headscale.example.com';
const KEY = 'hskey-recorded';

const createHeadscaleApi = () => {
  let calls = 0;
  const users = [
    { id: '1', name: 'alice', displayName: 'Alice', email: 'alice@example.com', provider: '', providerId: '', profilePicUrl: '', createdAt: '2026-09-01T08:00:00Z' },
    { id: '2', name: 'bob', displayName: '', email: '', provider: 'oidc', providerId: 'https://id.example.com/bob', profilePicUrl: '', createdAt: '2026-09-02T08:00:00Z' },
  ];
  const node = (k, u) => ({ id: String(k), machineKey: `mkey:${k}`, nodeKey: `nodekey:${k}`, discoKey: `discokey:${k}`, ipAddresses: [`100.64.0.${k}`, `fd7a:115c:a1e0::${k}`], name: `host-${k}`, user: users[u], lastSeen: '2026-12-20T10:00:00Z', expiry: null, createdAt: `2026-09-0${k}T09:00:00Z`, registerMethod: 'REGISTER_METHOD_AUTH_KEY', forcedTags: k === 2 ? ['tag:server'] : [], invalidTags: [], validTags: [], givenName: `host-${k}`, online: k !== 3, approvedRoutes: k === 2 ? ['10.0.0.0/24'] : [], availableRoutes: k === 2 ? ['10.0.0.0/24'] : [], subnetRoutes: [] });
  const nodes = [node(1, 0), node(2, 0), node(3, 1)];
  const apiKeys = [{ id: '1', prefix: 'hskeyAB', expiration: '2027-03-01T00:00:00Z', createdAt: '2026-12-01T00:00:00Z', lastSeen: null }];
  const pak = { alice: [{ user: users[0], id: '1', key: 'secret-key-never-read', reusable: true, ephemeral: false, used: true, expiration: '2027-01-01T00:00:00Z', createdAt: '2026-09-01T08:05:00Z', aclTags: ['tag:server'] }], bob: [] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, text: 'Unauthorized' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    if (req.path === '/api/v1/user') return { json: { users } };
    if (req.path === '/api/v1/node') return { json: { nodes } };
    if (req.path === '/api/v1/apikey') return { json: { apiKeys } };
    if (req.path === '/api/v1/preauthkey') return { json: { preAuthKeys: pak[req.query.get('user')] || [] } };
    return { status: 404, json: { code: 5, message: 'Not Found' } };
  };
  const advance = () => { nodes.push(node(4, 1)); };
  return { handler, key: KEY, advance };
};

module.exports = { createHeadscaleApi, ORIGIN };
