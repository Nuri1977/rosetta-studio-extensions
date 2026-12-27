'use strict';
// Recorded Foreman API v2 for the tests, written by hand in the shape of
// Foreman's API documentation (theforeman.org/api, v2: hosts, hostgroups,
// subnets, domains, operatingsystems, users, current_user); NOT captured from
// a real server. Every host in it is made up.
//
// Basic sign-in (a password or a personal access token) and
// "Accept: application/json,version=2". Lists answer
// { total, subtotal, page, per_page, search, sort, results }, paged with page
// and per_page. Times look like "2026-12-20 10:00:00 UTC".

const ORIGIN = 'https://foreman.example.com';
const USER = 'inlet';
const TOKEN = 'foremanRecordedToken01';

const createForemanApi = () => {
  let calls = 0;
  const host = (id, name, group, status) => ({ id, name, ip: `192.0.2.${id}`, ip6: null, mac: `52:54:00:00:00:${String(id).padStart(2, '0')}`, enabled: true, managed: true, build: false, comment: null, operatingsystem_id: 1, operatingsystem_name: 'RedHat 9.4', architecture_name: 'x86_64', domain_name: 'example.com', subnet_name: 'lab', hostgroup_id: group, hostgroup_title: group === 1 ? 'Base/Web' : 'Base/DB', location_name: 'Skopje', organization_name: 'Acme', owner_name: 'Admin User', model_name: 'KVM', compute_resource_name: 'libvirt', global_status: status, global_status_label: status === 0 ? 'OK' : 'Warning', configuration_status_label: 'No changes', uptime_seconds: 86400 * id, last_report: '2026-12-26 08:00:00 UTC', installed_at: '2026-06-01 12:00:00 UTC', created_at: '2026-06-01 11:00:00 UTC', updated_at: '2026-12-26 08:00:00 UTC' });
  const hosts = [host(1, 'web1.example.com', 1, 0), host(2, 'web2.example.com', 1, 1), host(3, 'db1.example.com', 2, 0)];
  const hostgroups = [{ id: 1, name: 'Web', title: 'Base/Web', description: null, parent_id: 3, operatingsystem_name: 'RedHat 9.4', architecture_name: 'x86_64', domain_name: 'example.com', subnet_name: 'lab', created_at: '2026-05-01 09:00:00 UTC', updated_at: '2026-05-01 09:00:00 UTC' }, { id: 2, name: 'DB', title: 'Base/DB', description: 'Databases', parent_id: 3, operatingsystem_name: 'RedHat 9.4', architecture_name: 'x86_64', domain_name: 'example.com', subnet_name: 'lab', created_at: '2026-05-01 09:00:00 UTC', updated_at: '2026-05-01 09:00:00 UTC' }, { id: 3, name: 'Base', title: 'Base', description: null, parent_id: null, operatingsystem_name: null, architecture_name: null, domain_name: null, subnet_name: null, created_at: '2026-05-01 08:00:00 UTC', updated_at: '2026-05-01 08:00:00 UTC' }];
  const subnets = [{ id: 1, name: 'lab', description: null, network_type: 'IPv4', network: '192.0.2.0', cidr: 24, mask: '255.255.255.0', gateway: '192.0.2.1', dns_primary: '192.0.2.2', dns_secondary: null, from: '192.0.2.10', to: '192.0.2.200', vlanid: 20, mtu: 1500, ipam: 'DHCP', boot_mode: 'DHCP', created_at: '2026-05-01 08:00:00 UTC', updated_at: '2026-05-01 08:00:00 UTC' }];
  const domains = [{ id: 1, name: 'example.com', fullname: 'Example lab', dns_id: 1, created_at: '2026-05-01 08:00:00 UTC', updated_at: '2026-05-01 08:00:00 UTC' }];
  const operatingsystems = [{ id: 1, name: 'RedHat', title: 'RedHat 9.4', description: null, family: 'Redhat', major: '9', minor: '4', release_name: '', created_at: '2026-05-01 08:00:00 UTC', updated_at: '2026-05-01 08:00:00 UTC' }];
  const users = [{ id: 4, login: 'admin', firstname: 'Admin', lastname: 'User', mail: 'root@example.com', admin: true, disabled: false, auth_source_name: 'Internal', timezone: null, locale: null, last_login_on: '2026-12-26 07:55:00 UTC', created_at: '2026-05-01 08:00:00 UTC', updated_at: '2026-12-26 07:55:00 UTC' }];
  const list = (items, req) => {
    const per = Number(req.query.get('per_page') || 20);
    const p = Number(req.query.get('page') || 1);
    return { json: { total: items.length, subtotal: items.length, page: p, per_page: per, search: null, sort: { by: null, order: null }, results: items.slice((p - 1) * per, p * per) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${TOKEN}`).toString('base64')}`) return { status: 401, json: { error: { message: 'Unable to authenticate user inlet' } } };
    if (!String(req.headers.accept || '').includes('version=2')) return { status: 406, json: { error: { message: 'version' } } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const lists = { '/api/hosts': hosts, '/api/hostgroups': hostgroups, '/api/subnets': subnets, '/api/domains': domains, '/api/operatingsystems': operatingsystems, '/api/users': users };
    if (req.path === '/api/current_user') return { json: users[0] };
    if (lists[req.path]) return list(lists[req.path], req);
    return { status: 404, json: { error: { message: 'Route overriden by Katello, use the /katello API endpoint instead.' } } };
  };
  const advance = () => { hosts.push(host(4, 'db2.example.com', 2, 0)); };
  return { handler, user: USER, token: TOKEN, advance };
};

module.exports = { createForemanApi, ORIGIN };
