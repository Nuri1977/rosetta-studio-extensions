'use strict';
// Recorded Fleet REST API for the tests, written by hand in the shape of
// Fleet's REST API reference (fleetdm.com/docs/rest-api); NOT captured from a
// real server. Every name and address in it is made up.
//
// Bearer token. Lists are { hosts: [...] } and the like, paged with page (from
// 0) and per_page. Errors are { message, errors: [{ name, reason }] }; one 429.

const ORIGIN = 'https://fleet.example.com';
const TOKEN = 'fleet_recorded';
const HOUR = 3600 * 1000;

const createFleetApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const host = (k) => ({ id: k, hostname: `host-${k}.local`, display_name: `host-${k}`, computer_name: `host-${k}`, uuid: `uuid-${k}`, hardware_serial: `SER${k}`, hardware_vendor: 'Apple Inc.', hardware_model: 'MacBookPro18,3', platform: k % 3 === 0 ? 'ubuntu' : 'darwin', os_version: k % 3 === 0 ? 'Ubuntu 24.04' : 'macOS 14.5', osquery_version: '5.12.1', cpu_brand: 'Apple M1 Pro', memory: 17179869184, primary_ip: '10.0.0.1', status: k % 4 === 0 ? 'offline' : 'online', team_id: 1, team_name: 'Workstations', issues: { failing_policies_count: k % 5 === 0 ? 1 : 0, total_issues_count: 0 }, last_enrolled_at: iso(T0), seen_time: iso(T0 + k * HOUR), detail_updated_at: iso(T0 + k * HOUR), created_at: iso(T0), updated_at: iso(T0 + k * HOUR) });
  const hosts = Array.from({ length: 130 }, (_, k) => host(k + 1));
  const teams = [{ id: 1, name: 'Workstations', description: 'Laptops', host_count: 130, user_count: 2, created_at: iso(T0) }];
  const users = [{ id: 1, name: 'Admin', email: 'admin@example.com', global_role: 'admin', sso_enabled: false, mfa_enabled: true, api_only: false, teams: [], created_at: iso(T0), updated_at: iso(T0) }, { id: 2, name: 'Reader', email: 'api@example.com', global_role: 'observer', sso_enabled: false, mfa_enabled: false, api_only: true, teams: [], created_at: iso(T0), updated_at: iso(T0) }];
  const policies = [{ id: 1, name: 'Disk encryption on', description: 'FileVault', query: 'SELECT 1 FROM disk_encryption WHERE encrypted = 1;', platform: 'darwin', critical: true, resolution: 'Turn on FileVault.', author_name: 'Admin', passing_host_count: 100, failing_host_count: 26, created_at: iso(T0), updated_at: iso(T0) }];
  const queries = [{ id: 1, name: 'Users', description: 'Local users', query: 'SELECT * FROM users;', team_id: null, interval: 3600, platform: '', observer_can_run: true, author_name: 'Admin', created_at: iso(T0), updated_at: iso(T0) }];
  const titles = [{ id: 1, name: 'Google Chrome.app', source: 'apps', hosts_count: 90, versions_count: 2, versions: [{ id: 10, version: '126.0' }, { id: 11, version: '127.0' }] }];
  const page = (key, all, req) => {
    const p = Number(req.query.get('page') || 0);
    const per = Number(req.query.get('per_page') || 1000000);
    return { json: { [key]: all.slice(p * per, (p + 1) * per) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Authentication required', errors: [{ name: 'base', reason: 'Authentication required' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const p = req.path.replace('/api/v1/fleet', '');
    if (p === '/me') return { json: { user: users[0] } };
    if (p === '/hosts') return page('hosts', hosts, req);
    if (p === '/teams') return page('teams', teams, req);
    if (p === '/users') return page('users', users, req);
    if (p === '/global/policies') return { json: { policies } };
    if (p === '/queries') return page('queries', queries, req);
    if (p === '/software/titles') return { json: { count: titles.length, ...page('software_titles', titles, req).json } };
    return { status: 404, json: { message: 'Resource Not Found', errors: [{ name: 'base', reason: 'not found' }] } };
  };
  const advance = () => { hosts[0] = { ...hosts[0], status: 'offline', updated_at: iso(Date.now()) }; hosts.push(host(131)); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createFleetApi, ORIGIN };
