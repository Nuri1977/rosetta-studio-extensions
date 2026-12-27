'use strict';
// Recorded NetBird management API for the tests, written by hand in the shape
// of NetBird's API documentation (docs.netbird.io/api); NOT captured from a
// real account. Every name, address and ID in it is made up.
//
// Authorization: Token <personal access token>. Every list comes whole, as a
// plain JSON array.

const ORIGIN = 'https://netbird.example.com';
const TOKEN = 'nbp_recorded';

const createNetbirdApi = () => {
  let calls = 0;
  const grp = { id: 'g-all', name: 'All', peers_count: 2 };
  const peers = [
    { id: 'p-1', name: 'laptop', hostname: 'laptop.local', ip: '100.90.0.1', connection_ip: '203.0.113.5', dns_label: 'laptop.netbird.cloud', connected: true, last_seen: '2026-12-20T10:00:00Z', last_login: '2026-12-01T08:00:00Z', os: 'Darwin 15.1', kernel_version: '24.1.0', version: '0.36.5', ui_version: 'netbird-desktop-ui/0.36.5', user_id: 'u-1', ssh_enabled: false, login_expiration_enabled: true, login_expired: false, approval_required: false, country_code: 'DE', city_name: 'Berlin', serial_number: 'C02X', groups: [grp], accessible_peers_count: 1, geoname_id: 2950159 },
    { id: 'p-2', name: 'server', hostname: 'srv-1', ip: '100.90.0.2', connection_ip: '198.51.100.7', dns_label: 'server.netbird.cloud', connected: false, last_seen: '2026-12-19T22:00:00Z', last_login: '2026-11-01T08:00:00Z', os: 'Linux', kernel_version: '6.8.0', version: '0.36.5', ui_version: '', user_id: 'u-2', ssh_enabled: true, login_expiration_enabled: false, login_expired: false, approval_required: false, country_code: 'NL', city_name: 'Amsterdam', serial_number: '', groups: [grp], accessible_peers_count: 1 },
  ];
  const groups = [{ ...grp, issued: 'api', resources_count: 0, peers: peers.map((p) => ({ id: p.id, name: p.name })), resources: [] }];
  const users = [
    { id: 'u-1', email: 'admin@example.com', name: 'Admin', role: 'owner', status: 'active', issued: 'api', last_login: '2026-12-20T09:00:00Z', is_current: true, is_service_user: false, is_blocked: false, auto_groups: ['g-all'] },
    { id: 'u-2', email: '', name: 'ci-bot', role: 'admin', status: 'active', issued: 'api', last_login: null, is_current: false, is_service_user: true, is_blocked: false, auto_groups: [] },
  ];
  const setupKeys = [{ id: 'k-1', name: 'servers', key: 'A616****', type: 'reusable', state: 'valid', valid: true, revoked: false, ephemeral: false, used_times: 3, usage_limit: 0, expires: '2027-06-01T00:00:00Z', last_used: '2026-12-10T00:00:00Z', updated_at: '2026-10-01T00:00:00Z', auto_groups: ['g-all'] }];
  const routes = [{ id: 'r-1', network_id: 'office', network_type: 'IPv4', description: 'Office LAN', enabled: true, network: '10.10.0.0/16', domains: null, peer: 'p-2', peer_groups: null, metric: 9999, masquerade: true, keep_route: false, groups: ['g-all'], access_control_groups: [] }];
  const policies = [{ id: 'pol-1', name: 'Default', description: 'All to all', enabled: true, rules: [{ id: 'pol-1', name: 'Default', action: 'accept', bidirectional: true, protocol: 'all', sources: [grp], destinations: [grp] }], source_posture_checks: [] }];
  const ev = (k, at) => ({ id: String(k), timestamp: at, activity: 'Peer added', activity_code: 'peer.user.add', initiator_id: 'u-1', initiator_name: 'Admin', initiator_email: 'admin@example.com', target_id: 'p-1', meta: { name: 'laptop' } });
  const events = [ev(2, '2026-12-02T10:00:00Z'), ev(1, '2026-12-01T10:00:00Z')];
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { message: 'token invalid', code: 401 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    const map = { '/api/peers': peers, '/api/groups': groups, '/api/users': users, '/api/setup-keys': setupKeys, '/api/routes': routes, '/api/policies': policies, '/api/events/audit': events };
    if (map[req.path]) return { json: map[req.path] };
    return { status: 404, json: { message: 'not found', code: 404 } };
  };
  const advance = () => { events.unshift(ev(3, '2026-12-03T10:00:00Z')); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createNetbirdApi, ORIGIN };
