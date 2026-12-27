'use strict';
// Recorded Kolide (1Password Device Trust) API for the tests, written by hand
// in the shape of its API reference (kolideapi.readme.io, version 2026-04-07:
// devices, people, issues, checks and audit logs); NOT captured from a real
// account. Every device and person in it is made up.
//
// Bearer API key and an X-Kolide-Api-Version header. Lists answer
// { data, pagination: { next, next_cursor, current_cursor, count } }, paged
// with per_page and cursor; query filters, such as timestamp>…, narrow them.

const ORIGIN = 'https://api.kolide.com';
const KEY = 'k2sk_v1_recordedKey01';

const createKolideApi = () => {
  let calls = 0;
  const people = [
    { id: '11', name: 'Ana Kovač', email: 'ana@example.com', created_at: '2026-01-05T08:00:00Z', last_authenticated_at: '2026-12-26T08:00:00Z', has_registered_device: true, usernames: [] },
    { id: '12', name: 'Ben Ito', email: 'ben@example.com', created_at: '2026-03-01T08:00:00Z', last_authenticated_at: null, has_registered_device: false, usernames: [] },
  ];
  const devices = [
    { id: '301', name: 'Ana’s MacBook Pro', registered_at: '2026-01-06T09:00:00Z', last_authenticated_at: '2026-12-26T08:00:00Z', last_seen_at: '2026-12-26T09:30:00Z', registered_owner_info: { identifier: '11', link: 'https://api.kolide.com/people/11', email: 'ana@example.com', usernames: ['ana'] }, operating_system: 'macOS 15.2', hardware_model: 'MacBook Pro (14-inch, 2024)', serial: 'C02XK0AAA', hardware_uuid: 'uuid-301', note: null, auth_state: 'Good', will_block_at: null, product_image_url: null, auth_configuration: { device_id: '301', authentication_mode: 'only_registered_owner', person_groups: [] }, device_type: 'Mac', form_factor: 'Computer' },
    { id: '302', name: 'build-agent-7', registered_at: '2026-06-02T09:00:00Z', last_authenticated_at: null, last_seen_at: '2026-12-25T23:00:00Z', registered_owner_info: null, operating_system: 'Ubuntu 24.04', hardware_model: 'Virtual Machine', serial: null, hardware_uuid: 'uuid-302', note: 'CI runner', auth_state: 'Will Block', will_block_at: '2026-12-30T00:00:00Z', product_image_url: null, auth_configuration: null, device_type: 'Linux', form_factor: 'Computer' },
  ];
  const issues = [{ id: '7001', issue_key: 'path', issue_value: '/Applications/OldVPN.app', title: 'Unapproved VPN installed', value: { version: '1.2' }, exempted: false, detected_at: '2026-12-20T10:00:00Z', resolved_at: null, blocks_device_at: '2026-12-30T00:00:00Z', last_rechecked_at: '2026-12-26T09:00:00Z', device_information: { identifier: '302', link: 'https://api.kolide.com/devices/302' }, check_information: { identifier: '55', link: 'https://api.kolide.com/checks/55' } }];
  const checks = [{ id: '55', name: 'No unapproved VPN', slug: 'no-unapproved-vpn', compatible_platforms: ['darwin', 'linux'], description: 'Finds VPN apps that are not on the approved list.', topics: ['security'], osquery_sql_template: 'SELECT 1;', issue_title: 'Unapproved VPN installed', fix_instructions_template: 'Remove it.', rationale_template: 'Policy.', check_tags: [{ id: '1', name: 'Security' }], blocks_auth_configuration: { enabled: true }, targeting_configuration: { all: true }, percent_passing: 97, kolide_provided: false, type: 'custom' }];
  const log = (id, ts, what) => ({ id, timestamp: ts, actor_name: 'Ana Kovač', description: what, actor_info: { actor_name: 'Ana Kovač', actor_email: 'ana@example.com', actor_type: 'User' } });
  const audit = [log('a1', '2026-12-20T09:00:00Z', 'Created check No unapproved VPN'), log('a2', '2026-12-21T09:00:00Z', 'Exempted issue 6990'), log('a3', '2026-12-22T09:00:00Z', 'Registered device 302')];
  const list = (items, req) => {
    const per = Math.min(Number(req.query.get('per_page') || 25), 2);
    const start = Number(req.query.get('cursor') || 0);
    const more = start + per < items.length;
    return { json: { data: items.slice(start, start + per), pagination: { next: more ? `${ORIGIN}${req.path}?cursor=${start + per}` : '', next_cursor: more ? String(start + per) : '', current_cursor: String(start), count: Math.min(per, items.length - start) } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Unauthorized' } };
    if (req.headers['x-kolide-api-version'] !== '2026-04-07') return { status: 400, json: { error: 'version' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    switch (req.path) {
      case '/people': return list(people, req);
      case '/devices': return list(devices, req);
      case '/issues': return list(issues, req);
      case '/checks': return list(checks, req);
      case '/audit_logs': {
        const m = (req.query.get('query') || '').match(/^timestamp>(.+)$/);
        return list(audit.filter((a) => !m || Date.parse(a.timestamp) > Date.parse(m[1])), req);
      }
      default: return { status: 404, json: { error: 'Not found' } };
    }
  };
  const advance = () => {
    audit.push(log('a4', '2026-12-23T09:00:00Z', 'Resolved issue 7001'));
    issues[0] = { ...issues[0], resolved_at: '2026-12-23T09:00:00Z', blocks_device_at: null };
  };
  return { handler, key: KEY, advance };
};

module.exports = { createKolideApi, ORIGIN };
