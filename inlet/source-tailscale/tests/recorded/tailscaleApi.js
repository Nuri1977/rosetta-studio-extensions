'use strict';
// Recorded Tailscale API v2 for the tests, written by hand in the shape of
// Tailscale's API documentation (tailscale.com/api); NOT captured from a real
// tailnet. Every name, key and address in it is made up.
//
// Authorization: Bearer <access token>. Each list is one page: { devices },
// { users }, { keys }, { webhooks }. Errors are { message }.

const ORIGIN = 'https://api.tailscale.com';
const TOKEN = 'tskey-api-kExample-0000000000000000';
const HOUR = 3600 * 1000;

const createTailscaleApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace(/\.\d+Z$/, 'Z');
  const data = {
    devices: Array.from({ length: 5 }, (_, k) => ({ id: `9000${k}`, nodeId: `nAbc${k}CNTRL`, name: `host${k}.tail1234.ts.net`, hostname: `host${k}`, user: 'amelie@example.com', os: k % 2 ? 'linux' : 'macOS', clientVersion: '1.76.1-t1234', addresses: [`100.64.0.${k + 1}`, `fd7a:115c:a1e0::${k + 1}`], tags: k === 4 ? ['tag:server'] : [], authorized: true, isExternal: false, keyExpiryDisabled: k === 4, updateAvailable: false, blocksIncomingConnections: false, machineKey: `mkey:${k}`, nodeKey: `nodekey:${k}`, tailnetLockKey: `nlpub:${k}`, advertisedRoutes: k === 4 ? ['10.0.0.0/24'] : [], enabledRoutes: [], clientConnectivity: { endpoints: ['203.0.113.5:41641'], derp: '', mappingVariesByDestIP: false }, created: iso(T0 + k * HOUR), lastSeen: iso(T0 + (k + 5) * HOUR), expires: iso(T0 + 180 * 24 * HOUR) })),
    users: [{ id: '1001', displayName: 'Amelie Example', loginName: 'amelie@example.com', profilePicUrl: '', tailnetId: 'T1234', type: 'member', role: 'owner', status: 'active', deviceCount: 4, currentlyConnected: true, created: iso(T0), lastSeen: iso(T0 + HOUR) }, { id: '1002', displayName: 'Bo', loginName: 'bo@example.org', profilePicUrl: '', tailnetId: 'T1234', type: 'shared', role: 'member', status: 'idle', deviceCount: 1, currentlyConnected: false, created: iso(T0), lastSeen: iso(T0 + 2 * HOUR) }],
    keys: [{ id: 'kAuth1CNTRL', keyType: 'auth', description: 'servers', userId: '1001', capabilities: { devices: { create: { reusable: true, ephemeral: false, preauthorized: true, tags: ['tag:server'] } } }, tags: ['tag:server'], invalid: false, created: iso(T0), expires: iso(T0 + 90 * 24 * HOUR) }, { id: 'kApi2CNTRL', keyType: 'api', description: 'warehouse', userId: '1001', scopes: ['all:read'], invalid: false, created: iso(T0), expires: iso(T0 + 90 * 24 * HOUR), revoked: iso(T0 + HOUR) }],
    webhooks: [{ endpointId: 'wh1', endpointUrl: 'https://hooks.example.com/ts', providerType: 'slack', creatorLoginName: 'amelie@example.com', subscriptions: ['nodeCreated'], created: iso(T0), lastModified: iso(T0 + HOUR) }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'API token invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'rate limit exceeded' } };
    const m = req.path.match(/^\/api\/v2\/tailnet\/([^/]+)\/(\w+)$/);
    if (!m || m[1] !== '-' || !data[m[2]]) return { status: 404, json: { message: 'not found' } };
    if (m[2] === 'devices' && req.query.get('fields') !== 'all' && req.query.has('fields')) return { status: 400, json: { message: 'bad fields' } };
    return { json: { [m[2]]: data[m[2]] } };
  };
  const advance = () => { data.devices[0] = { ...data.devices[0], hostname: 'renamed' }; data.users.push({ ...data.users[1], id: '1003', loginName: 'cy@example.com' }); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createTailscaleApi, ORIGIN };
