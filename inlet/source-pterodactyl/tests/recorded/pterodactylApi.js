'use strict';
// Recorded Pterodactyl Application API for the tests, written by hand in the
// shape of the panel's Application API (its routes and transformers, and the
// community API reference at dashflo.net/docs/api/pterodactyl/v1); NOT
// captured from a real panel. Every user and server in it is made up.
//
// Bearer ptla_ key on /api/application/…. Lists answer { object: 'list',
// data: [{ object, attributes }], meta: { pagination } }, paged with page and
// per_page.

const ORIGIN = 'https://panel.example.com';
const KEY = 'ptla_recorded_key';

const createPterodactylApi = () => {
  let calls = 0;
  const wrap = (object, attributes) => ({ object, attributes });
  const t = { created_at: '2026-10-01T10:00:00+00:00', updated_at: '2026-12-01T10:00:00+00:00' };
  const server = (k) => wrap('server', { id: k, external_id: null, uuid: `9a1b0000-0000-4000-8000-${String(k).padStart(12, '0')}`, identifier: `9a1b${String(k).padStart(4, '0')}`, name: `mc-${k}`, description: '', status: k === 3 ? 'installing' : null, suspended: k % 50 === 0, limits: { memory: 2048, swap: 0, disk: 10240, io: 500, cpu: 200, threads: null, oom_disabled: true }, feature_limits: { databases: 1, allocations: 1, backups: 2 }, user: k % 2 ? 1 : 2, node: k % 2 ? 1 : 2, allocation: k, nest: 1, egg: 3, container: { startup_command: 'java -jar server.jar', image: 'ghcr.io/pterodactyl/yolks:java_21' }, ...t });
  const data = {
    users: [wrap('user', { id: 1, external_id: null, uuid: 'u-1', username: 'ana', email: 'ana@example.com', first_name: 'Ana', last_name: 'Lee', language: 'en', root_admin: true, '2fa': true, ...t }), wrap('user', { id: 2, external_id: 'crm-22', uuid: 'u-2', username: 'ben', email: 'ben@example.com', first_name: 'Ben', last_name: 'Ray', language: 'en', root_admin: false, '2fa': false, ...t })],
    servers: Array.from({ length: 210 }, (_, i) => server(i + 1)),
    nodes: [1, 2].map((id) => wrap('node', { id, uuid: `n-${id}`, public: true, name: `node-${id}`, description: '', location_id: 1, fqdn: `node${id}.example.com`, scheme: 'https', behind_proxy: false, maintenance_mode: id === 2, memory: 65536, memory_overallocate: 0, disk: 512000, disk_overallocate: 0, upload_size: 100, daemon_listen: 8080, daemon_sftp: 2022, daemon_base: '/var/lib/pterodactyl/volumes', allocated_resources: { memory: 4096 * id, disk: 20480 }, ...t })),
    locations: [wrap('location', { id: 1, short: 'eu-1', long: 'Frankfurt', ...t })],
    nests: [wrap('nest', { id: 1, uuid: 'nest-1', author: 'support@pterodactyl.io', name: 'Minecraft', description: 'Minecraft servers', ...t })],
  };
  const alloc = { 1: [wrap('allocation', { id: 1, ip: '10.0.0.1', alias: null, port: 25565, notes: null, assigned: true }), wrap('allocation', { id: 3, ip: '10.0.0.1', alias: 'mc.example.com', port: 25566, notes: 'spare', assigned: false })], 2: [wrap('allocation', { id: 2, ip: '10.0.0.2', alias: null, port: 25565, notes: null, assigned: true })] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ code: 'AuthenticationException', status: '401', detail: 'Unauthenticated.' }] } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { errors: [{ code: 'HttpException', status: '503', detail: 'Service Unavailable' }] } };
    const m = req.path.match(/^\/api\/application\/nodes\/(\d+)\/allocations$/);
    const rows = m ? alloc[m[1]] : data[req.path.replace('/api/application/', '')];
    if (!rows) return { status: 404, json: { errors: [{ code: 'NotFoundHttpException', status: '404', detail: 'The requested resource could not be found on the server.' }] } };
    const size = Number(req.query.get('per_page') || 50);
    const page = Number(req.query.get('page') || 1);
    const pages = Math.max(1, Math.ceil(rows.length / size));
    const list = rows.slice((page - 1) * size, page * size);
    return { json: { object: 'list', data: list, meta: { pagination: { total: rows.length, count: list.length, per_page: size, current_page: page, total_pages: pages, links: page < pages ? { next: `${ORIGIN}${req.path}?page=${page + 1}` } : {} } } } };
  };
  const advance = () => { data.servers.push(server(211)); data.servers[0].attributes.suspended = true; };
  return { handler, key: KEY, advance };
};

module.exports = { createPterodactylApi, ORIGIN };
