'use strict';
// Recorded Kong Admin API for the tests, written by hand in the shape of
// Kong Gateway's Admin API documentation (developer.konghq.com, Admin API
// reference); NOT captured from a real gateway. Every service and host in it
// is made up.
//
// Lists are { data, next, offset }: size sets the page, offset (from the
// answer) asks for the next one; no offset on the last page. Times are
// seconds. Enterprise: workspace in the path, Kong-Admin-Token header.

const ORIGIN = 'https://kong-admin.example.com';
const TOKEN = 'kong-recorded-token';

const createKongApi = () => {
  let calls = 0;
  const t = 1766224800;
  const base = (id) => ({ id, created_at: t, updated_at: t, tags: ['team-a'] });
  const services = [{ ...base('s1'), name: 'orders', protocol: 'http', host: 'orders.internal', port: 80, path: '/v1', retries: 5, connect_timeout: 60000, write_timeout: 60000, read_timeout: 60000, enabled: true, client_certificate: null, tls_verify: null, ca_certificates: null }, { ...base('s2'), name: 'users', protocol: 'https', host: 'users.internal', port: 443, path: null, retries: 5, connect_timeout: 60000, write_timeout: 60000, read_timeout: 60000, enabled: true, client_certificate: { id: 'c1' } }];
  const route = (id, name, svc, paths) => ({ ...base(id), name, service: { id: svc }, protocols: ['http', 'https'], methods: null, hosts: null, paths, headers: null, https_redirect_status_code: 426, regex_priority: 0, strip_path: true, preserve_host: false, request_buffering: true, response_buffering: true, path_handling: 'v0', snis: null, sources: null, destinations: null });
  const routes = [route('r1', 'orders-route', 's1', ['/orders']), route('r2', 'users-route', 's2', ['/users']), route('r3', 'users-admin', 's2', ['/admin/users'])];
  const consumers = [{ ...base('k1'), username: 'mobile-app', custom_id: 'app-1' }];
  const plugins = [{ ...base('p1'), name: 'rate-limiting', instance_name: null, enabled: true, service: { id: 's1' }, route: null, consumer: null, protocols: ['http', 'https'], config: { minute: 60, policy: 'local' } }, { ...base('p2'), name: 'key-auth', instance_name: null, enabled: true, service: null, route: { id: 'r2' }, consumer: null, protocols: ['http', 'https'], config: { key_names: ['apikey'] } }];
  const upstreams = [{ ...base('u1'), name: 'orders.internal', algorithm: 'round-robin', hash_on: 'none', hash_fallback: 'none', slots: 10000, host_header: null, healthchecks: { threshold: 0 } }];
  const targets = { u1: [{ id: 't1', target: '10.0.0.11:80', weight: 100, upstream: { id: 'u1' }, created_at: t, updated_at: t, tags: null }, { id: 't2', target: '10.0.0.12:80', weight: 100, upstream: { id: 'u1' }, created_at: t, updated_at: t, tags: null }] };
  const certificates = [{ ...base('c1'), cert: '-----BEGIN CERTIFICATE-----', key: '-----BEGIN PRIVATE KEY-----', snis: ['api.example.com'] }];
  const page = (req, all, max = 100) => {
    const size = Math.min(Number(req.query.get('size') || 100), max);
    const at = Number(req.query.get('offset') || 0);
    const data = all.slice(at, at + size);
    const more = at + size < all.length;
    return { json: { data, next: more ? `${req.path}?offset=${at + size}` : null, ...(more ? { offset: String(at + size) } : {}) } };
  };
  const handler = (req) => {
    if (req.headers['kong-admin-token'] !== TOKEN) return { status: 401, json: { message: 'Invalid RBAC credentials' } };
    if (!req.path.startsWith('/default/')) return { status: 404, json: { message: 'Not found' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'API rate limit exceeded' } };
    const path = req.path.slice('/default'.length);
    const lists = { '/services': [services, 1], '/routes': [routes, 2], '/consumers': [consumers], '/plugins': [plugins], '/upstreams': [upstreams], '/certificates': [certificates] };
    if (lists[path]) return page(req, ...lists[path]);
    const m = path.match(/^\/upstreams\/(\w+)\/targets$/);
    if (m && targets[m[1]]) return page(req, targets[m[1]], 1);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { routes.push(route('r4', 'orders-v2', 's1', ['/v2/orders'])); consumers.push({ ...base('k2'), username: 'partner', custom_id: null }); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createKongApi, ORIGIN };
