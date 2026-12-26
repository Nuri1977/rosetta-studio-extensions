'use strict';
// Recorded Keygen API (v1) for the tests, written by hand in the shape of the
// Keygen API reference (keygen.sh/docs/api); NOT captured from a real account.
// Every name and key in it is made up.
//
// Bearer token on https://api.keygen.sh/v1/accounts/<account>, accept
// application/vnd.api+json. Lists take page[size] (1 to 100) and
// page[number] and answer JSON:API { data: [{ id, type, attributes,
// relationships }], links: { self, next, ... } }, the links relative to the
// host. Errors are { errors: [{ title, detail, code }] }; one 429.

const ORIGIN = 'https://api.keygen.sh';
const ACCOUNT = '1fddcec8-8dd3-4d8d-9b16-215cac0f9b52';
const TOKEN = 'admin-keygen-recorded-token';

const createKeygenApi = () => {
  let calls = 0;
  const rel = (type, rid) => ({ data: rid ? { type, id: rid } : null });
  const t = { created: '2026-02-01T10:00:00.000Z', updated: '2026-02-02T10:00:00.000Z' };
  const licenses = [];
  const addLicense = (k) => licenses.push({ id: `lic-${k}`, type: 'licenses', attributes: { name: null, key: `KEY-${k}-AAAA`, expiry: '2027-02-01T10:00:00.000Z', status: k % 7 ? 'ACTIVE' : 'EXPIRED', uses: 0, suspended: false, protected: true, maxMachines: 3, maxCores: null, maxUses: null, requireHeartbeat: false, lastValidated: null, lastCheckOut: null, metadata: { seat: k }, ...t }, relationships: { account: rel('accounts', ACCOUNT), product: rel('products', 'prod-1'), policy: rel('policies', 'pol-1'), owner: rel('users', k % 2 ? 'user-1' : null), group: rel('groups', null) } });
  for (let k = 0; k < 130; k += 1) addLicense(k);
  const lists = {
    products: [{ id: 'prod-1', type: 'products', attributes: { name: 'Desktop App', code: 'desktop', url: 'https://example.com', distributionStrategy: 'LICENSED', platforms: ['macos', 'windows'], metadata: {}, ...t }, relationships: {} }],
    policies: [{ id: 'pol-1', type: 'policies', attributes: { name: 'Yearly', duration: 31536000, strict: true, floating: true, protected: true, maxMachines: 3, maxCores: null, maxUses: null, requireHeartbeat: false, expirationStrategy: 'RESTRICT_ACCESS', authenticationStrategy: 'TOKEN', metadata: {}, ...t }, relationships: { product: rel('products', 'prod-1') } }],
    machines: [{ id: 'mach-1', type: 'machines', attributes: { fingerprint: 'fp-1', name: 'Laptop', ip: null, hostname: 'laptop', platform: 'macos', cores: 8, requireHeartbeat: false, heartbeatStatus: 'NOT_STARTED', lastHeartbeat: null, metadata: {}, ...t }, relationships: { product: rel('products', 'prod-1'), license: rel('licenses', 'lic-1'), owner: rel('users', 'user-1') } }],
    users: [{ id: 'user-1', type: 'users', attributes: { fullName: 'Ana Petrova', firstName: 'Ana', lastName: 'Petrova', email: 'ana@acme.example', status: 'ACTIVE', role: 'user', metadata: {}, ...t }, relationships: { group: rel('groups', null) } }],
    licenses,
  };
  const page = (req, all, name) => {
    const size = Math.min(100, Number(req.query.get('page[size]') || 10));
    const n = Number(req.query.get('page[number]') || 1);
    const link = (p) => `/v1/accounts/${ACCOUNT}/${name}?page[number]=${p}&page[size]=${size}`;
    const last = Math.max(1, Math.ceil(all.length / size));
    return { json: { data: all.slice((n - 1) * size, n * size), links: { self: link(n), first: link(1), last: link(last), prev: n > 1 ? link(n - 1) : null, next: n < last ? link(n + 1) : null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: [{ title: 'Unauthorized', detail: 'Token format is invalid (make sure that you\'re providing a token value from a recognized token type)', code: 'TOKEN_FORMAT_INVALID' }] } };
    if (req.headers.accept !== 'application/vnd.api+json') return { status: 400, json: { errors: [{ title: 'Bad request', detail: 'accept' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ title: 'Too many requests', detail: 'Throttle limit has been reached for your IP address.', code: 'TOO_MANY_REQUESTS' }] } };
    const m = req.path.match(/^\/v1\/accounts\/([^/]+)\/(\w+)$/);
    if (!m || m[1] !== ACCOUNT) return { status: 404, json: { errors: [{ title: 'Not found', detail: 'The requested account was not found' }] } };
    if (m[2] === 'me') return { json: { data: lists.users[0] } };
    if (lists[m[2]]) return page(req, lists[m[2]], m[2]);
    return { status: 404, json: { errors: [{ title: 'Not found', detail: 'not found' }] } };
  };
  // A new license.
  return { token: TOKEN, handler, advance: () => addLicense(130) };
};

module.exports = { createKeygenApi, ORIGIN, ACCOUNT };
