'use strict';
// Recorded Ploi API for the tests, written by hand in the shape of Ploi's API
// documentation (developers.ploi.io); NOT captured from a real account. Every
// name in it is made up.
//
// Bearer token on https://ploi.io/api. Lists answer { data, links, meta } with
// page and per_page (50 at most); sites and databases are listed per server.
// Errors are { message }; one 429 on the way.

const ORIGIN = 'https://ploi.io';
const KEY = 'ploi_recorded_token';
const DAY = 86400000;
const stamp = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');

const createPloiApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const servers = [];
  for (let k = 1; k <= 52; k += 1) servers.push({ id: k, type: 'server', name: `server-${k}`, ip_address: `198.51.100.${k}`, php_version: '8.3', php_cli_version: '8.3', installed_php_versions: ['8.3'], php_full_versions: { 8.3: '8.3.27' }, php_full_versions_checked_at: '2026-10-27T02:00:12.000000Z', mysql_version: 8.0, sites_count: k <= 2 ? 2 : 0, status: 'Server active', status_id: 0, created_at: stamp(T0 + k * DAY) });
  const sites = [];
  const addSite = (k, server) => sites.push({ id: k, status: 'active', server_id: server, domain: `app${k}.example.com`, deploy_script: true, web_directory: '/public', project_type: k % 2 ? 'laravel' : 'wordpress', project_root: '/', last_deploy_at: k === 1 ? stamp(T0 + 150 * DAY) : null, system_user: 'ploi', php_version: '8.3', health_url: null, notification_urls: { slack: null, discord: null, webhook: null }, has_repository: k % 2 === 1, deployment_type: 'default', quick_deploy: false, disk_usage: { bytes: 1048576 * k, human: `${k} MB` }, created_at: stamp(T0 + (100 + k) * DAY) });
  addSite(1, 1); addSite(2, 1); addSite(3, 2); addSite(4, 2);
  const databases = [{ id: 7, type: 'mysql', name: 'app1', server_id: 1, status: 'active', created_at: stamp(T0 + 101 * DAY) }];
  const page = (rows, q, path) => {
    const per = Math.min(Number(q.get('per_page') || 15), 50);
    const p = Number(q.get('page') || 1);
    const last = Math.max(1, Math.ceil(rows.length / per));
    const link = (n) => (n >= 1 && n <= last ? `http://ploi.io${path}?page=${n}` : null);
    return { json: { data: rows.slice((p - 1) * per, p * per), links: { first: link(1), last: link(last), prev: link(p - 1), next: link(p + 1) }, meta: { current_page: p, from: (p - 1) * per + 1, last_page: last, path: `http://ploi.io${path}`, per_page: per, to: Math.min(p * per, rows.length), total: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/servers') return page(servers, req.query, req.path);
    const m = req.path.match(/^\/api\/servers\/(\d+)\/(sites|databases)$/);
    if (m) {
      const id = Number(m[1]);
      if (!servers.some((s) => s.id === id)) return { status: 404, json: { message: 'Not found.' } };
      return page((m[2] === 'sites' ? sites : databases).filter((r) => r.server_id === id), req.query, req.path);
    }
    return { status: 404, json: { message: 'Not found.' } };
  };
  return { key: KEY, handler, advance: () => addSite(5, 3) };
};

module.exports = { createPloiApi, ORIGIN };
