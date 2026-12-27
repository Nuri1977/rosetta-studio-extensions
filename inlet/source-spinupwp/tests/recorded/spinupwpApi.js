'use strict';
// Recorded SpinupWP API for the tests, written by hand in the shape of
// SpinupWP's API reference (api.spinupwp.com); NOT captured from a real
// account. Every name in it is made up.
//
// Bearer token on https://api.spinupwp.app/v1. Lists answer { data,
// pagination: { previous, next, per_page, count } } with page and limit (100
// at most); next is a full link. Errors are { message }; one 429 on the way.

const ORIGIN = 'https://api.spinupwp.app';
const KEY = 'spinupwp_recorded_token';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();

const createSpinupwpApi = () => {
  let calls = 0;
  const T0 = Date.now() - 900 * HOUR;
  const servers = [1, 2].map((k) => ({ id: k, name: `wp-${k}`, provider_name: 'DigitalOcean', ubuntu_version: '24.04', ip_address: `192.0.2.${k}`, ssh_port: 22, timezone: 'UTC', region: 'fra1', size: '2 GB / 1 vCPU', disk_space: { total: 50000000000, available: 40000000000, used: 10000000000, updated_at: iso(T0) }, database: { server: 'mysql-8.0', host: 'localhost', port: 3306 }, ssh_publickey: 'ssh-ed25519 AAAA', git_publickey: 'ssh-ed25519 BBBB', connection_status: 'connected', reboot_required: k === 2, upgrade_required: false, install_notes: null, created_at: iso(T0 + k * HOUR), status: 'provisioned' }));
  const sites = [];
  const addSite = (k) => sites.push({ id: k, server_id: (k % 2) + 1, domain: `blog${k}.example.com`, dns_provider_id: null, additional_domains: [{ id: 100 + k, domain: `www.blog${k}.example.com`, redirect: { enabled: true }, created_at: iso(T0) }], site_user: `blog${k}`, user_auth: null, ssh_keys: [], php_version: '8.3', public_folder: '/', is_wordpress: true, page_cache: { enabled: k % 3 === 0 }, https: { enabled: true }, nginx: { uploads_directory_protected: true, xmlrpc_protected: true, subdirectory_rewrite_in_place: false }, database: { id: 200 + k, user_id: 300 + k, table_prefix: 'wp_' }, backups: { files: true, database: true, paths_to_exclude: '', retention_period: 30, next_run_time: iso(T0 + 1000 * HOUR), storage_provider: { id: 1, region: 'eu-central-1', bucket: 'backups' } }, wp_core_update: k === 4, wp_theme_updates: 0, wp_plugin_updates: k % 4, git: { enabled: false }, basic_auth: { enabled: false, username: null }, cron: { enabled: true }, subdomain: null, created_at: iso(T0 + (10 + k) * HOUR), disabled_at: null, status: 'deployed' });
  for (let k = 1; k <= 130; k += 1) addSite(k);
  const events = [1, 2, 3].map((k) => ({ id: k, initiated_by: 'Jo Example', server_id: 1, name: `Deploying site blog${k}.example.com`, status: k === 3 ? 'failed' : 'deployed', output: k === 3 ? 'Could not reach the server.' : null, created_at: iso(T0 + k * HOUR), started_at: iso(T0 + k * HOUR), finished_at: iso(T0 + k * HOUR + 60000) }));
  const page = (rows, q, path) => {
    const per = Math.min(Number(q.get('limit') || 10), 100);
    const p = Number(q.get('page') || 1);
    const more = p * per < rows.length;
    const link = (n) => `${ORIGIN}${path}?page=${n}&limit=${per}`;
    return { json: { data: rows.slice((p - 1) * per, p * per), pagination: { previous: p > 1 ? link(p - 1) : null, next: more ? link(p + 1) : null, per_page: per, count: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    const lists = { '/v1/servers': servers, '/v1/sites': sites, '/v1/events': events };
    if (lists[req.path]) return page(lists[req.path], req.query, req.path);
    return { status: 404, json: { message: 'Not found.' } };
  };
  return { key: KEY, handler, advance: () => addSite(131) };
};

module.exports = { createSpinupwpApi, ORIGIN };
