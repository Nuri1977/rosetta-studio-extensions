'use strict';
// Recorded Coder REST API for the tests, written by hand in the shape of
// Coder's API reference (coder.com/docs/reference/api); NOT captured from a
// real deployment. Every user and workspace in it is made up.
//
// Coder-Session-Token header on /api/v2/…. Users, workspaces and the audit
// log page with limit and offset and answer { <list>, count }; templates and
// organizations are plain arrays.

const ORIGIN = 'https://coder.example.com';
const KEY = 'coder_recorded_token';

const createCoderApi = () => {
  let calls = 0;
  const org = '0f1e2d3c-0000-4000-8000-000000000001';
  const ws = (k) => ({ id: `ws-${String(k).padStart(4, '0')}`, name: `dev-${k}`, owner_id: k % 3 ? 'u-1' : 'u-2', owner_name: k % 3 ? 'ana' : 'ben', organization_id: org, template_id: 't-1', template_name: 'docker', latest_build: { status: k % 4 ? 'running' : 'stopped', transition: k % 4 ? 'start' : 'stop' }, outdated: k === 2, autostart_schedule: k === 1 ? 'CRON_TZ=Europe/Skopje 30 8 * * 1-5' : null, ttl_ms: 28800000, last_used_at: '2026-12-20T10:00:00Z', dormant_at: null, deleting_at: null, health: { healthy: true, failing_agents: [] }, created_at: '2026-11-01T10:00:00Z', updated_at: '2026-12-20T10:00:00Z' });
  const users = [{ id: 'u-1', username: 'ana', email: 'ana@example.com', name: 'Ana Lee', status: 'active', login_type: 'oidc', roles: [{ name: 'owner', display_name: 'Owner' }], organization_ids: [org], last_seen_at: '2026-12-24T10:00:00Z', created_at: '2026-10-01T10:00:00Z', updated_at: '2026-12-24T10:00:00Z' }, { id: 'u-2', username: 'ben', email: 'ben@example.com', name: '', status: 'active', login_type: 'password', roles: [], organization_ids: [org], created_at: '2026-10-02T10:00:00Z', updated_at: '2026-12-01T10:00:00Z' }, { id: 'u-3', username: 'cy', email: 'cy@example.com', status: 'suspended', login_type: 'password', roles: [], organization_ids: [org], created_at: '2026-10-03T10:00:00Z', updated_at: '2026-11-01T10:00:00Z' }];
  const workspaces = Array.from({ length: 230 }, (_, i) => ws(i + 1));
  const templates = [{ id: 't-1', name: 'docker', display_name: 'Docker', description: 'A container', organization_id: org, organization_name: 'coder', provisioner: 'terraform', active_version_id: 'v-1', active_user_count: 2, deprecated: false, created_by_name: 'ana', build_time_stats: { start: { P50: 31000, P95: 52000 } }, created_at: '2026-10-05T10:00:00Z', updated_at: '2026-12-01T10:00:00Z' }, { id: 't-2', name: 'k8s', display_name: '', organization_id: org, organization_name: 'coder', provisioner: 'terraform', active_version_id: 'v-9', active_user_count: 0, deprecated: true, created_by_name: 'ana', created_at: '2026-10-06T10:00:00Z', updated_at: '2026-11-01T10:00:00Z' }];
  const organizations = [{ id: org, name: 'coder', display_name: 'Coder', description: '', is_default: true, created_at: '2026-10-01T10:00:00Z', updated_at: '2026-10-01T10:00:00Z' }];
  const log = (k, day) => ({ id: `al-${k}`, time: `2026-12-${day}T10:00:00Z`, organization_id: org, user: { id: 'u-1', username: 'ana' }, action: k % 2 ? 'write' : 'create', resource_type: 'workspace', resource_id: 'ws-0001', resource_target: 'dev-1', status_code: 200, ip: '10.0.0.5', user_agent: 'coder-cli', description: `{user} updated workspace {target} ${k}`, diff: { ttl: { old: 3600000, new: 28800000, secret: false } }, additional_fields: {} });
  const audit = [log(1, 20), log(2, 21), log(3, 22), log(4, 23), log(5, 24)];
  const handler = (req) => {
    if (req.headers['coder-session-token'] !== KEY) return { status: 401, json: { message: 'API key is invalid.', detail: 'The API key secret is invalid.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { message: 'Service unavailable' } };
    const limit = Number(req.query.get('limit') || 0);
    const offset = Number(req.query.get('offset') || 0);
    const page = (rows, field) => ({ json: { [field]: limit ? rows.slice(offset, offset + limit) : rows.slice(offset), count: rows.length } });
    switch (req.path) {
      case '/api/v2/users/me': return { json: users[0] };
      case '/api/v2/users': return page(users, 'users');
      case '/api/v2/workspaces': return page(workspaces, 'workspaces');
      case '/api/v2/templates': return { json: templates };
      case '/api/v2/organizations': return { json: organizations };
      case '/api/v2/audit': {
        const from = (req.query.get('q') || '').match(/date_from:(\S+)/);
        const rows = audit.filter((a) => !from || a.time.slice(0, 10) >= from[1]).sort((a, b) => b.time.localeCompare(a.time));
        return page(rows, 'audit_logs');
      }
      default: return { status: 404, json: { message: 'Route not found.' } };
    }
  };
  const advance = () => { workspaces.push(ws(231)); workspaces[0].latest_build = { status: 'stopped', transition: 'stop' }; audit.push(log(6, 26)); };
  return { handler, key: KEY, advance };
};

module.exports = { createCoderApi, ORIGIN };
