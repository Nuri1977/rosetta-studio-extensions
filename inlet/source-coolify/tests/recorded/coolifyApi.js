'use strict';
// Recorded Coolify API for the tests, written by hand in the shape of Coolify's
// API documentation (coolify.io/docs/api-reference); NOT captured from a real
// Coolify. Every name and address in it is made up.
//
// Authorization: Bearer <token>. Each list is a plain JSON array, all in one
// answer. Errors are { message }.

const ORIGIN = 'https://coolify.example.com';
const TOKEN = '3|ExampleCoolifyToken0000000000000000';
const HOUR = 3600 * 1000;

const createCoolifyApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace(/\.\d+Z$/, '.000000Z');
  const ts = (k) => ({ created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + (k + 1) * HOUR) });
  const data = {
    projects: [1, 2].map((id) => ({ id, uuid: `p${id}abc`, name: `Project ${id}`, description: null, ...ts(id) })),
    servers: [{ id: 0, uuid: 'srv0', name: 'localhost', description: 'This machine', ip: 'host.docker.internal', user: 'root', port: 22, proxy_type: 'traefik', settings: { is_reachable: true, is_usable: true, is_build_server: false }, ...ts(0) }, { id: 1, uuid: 'srv1', name: 'edge', description: null, ip: '203.0.113.10', user: 'root', port: 22, proxy_type: 'caddy', settings: { is_reachable: false, is_usable: true, is_build_server: false }, ...ts(1) }],
    applications: Array.from({ length: 4 }, (_, k) => ({ id: k + 1, uuid: `app${k}`, name: `web-${k}`, description: null, fqdn: `https://web${k}.example.com`, status: k === 2 ? 'exited:unhealthy' : 'running:healthy', build_pack: 'nixpacks', git_repository: `acme/web-${k}`, git_branch: 'main', git_commit_sha: 'HEAD', ports_exposes: '3000', environment_id: 1, destination_id: 0, last_online_at: iso(T0 + 50 * HOUR), ...ts(k + 2) })),
    databases: [{ id: 1, uuid: 'db1', name: 'postgresql-main', description: null, database_type: 'standalone-postgresql', image: 'postgres:16-alpine', status: 'running:healthy', is_public: false, public_port: null, environment_id: 1, destination_id: 0, last_online_at: iso(T0 + 50 * HOUR), postgres_password: 'never-read', ...ts(7) }],
    services: [{ id: 1, uuid: 'svc1', name: 'plausible', description: null, service_type: 'plausible', status: 'running:healthy', server_id: 0, environment_id: 2, destination_id: 0, ...ts(8) }],
    teams: [{ id: 0, name: 'Root Team', description: null, personal_team: false, ...ts(0) }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    const m = req.path.match(/^\/api\/v1\/(\w+)$/);
    if (!m || !data[m[1]]) return { status: 404, json: { message: 'Not found.' } };
    return { json: data[m[1]] };
  };
  const advance = () => {
    data.applications[1] = { ...data.applications[1], name: 'web-renamed', updated_at: iso(Date.now()) };
    data.projects.push({ id: 3, uuid: 'p3abc', name: 'Project 3', description: 'new', ...ts(60) });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createCoolifyApi, ORIGIN };
