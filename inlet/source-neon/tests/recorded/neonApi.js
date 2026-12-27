'use strict';
// Recorded Neon API v2 for the tests, written by hand in the shape of Neon's
// API documentation (api-docs.neon.tech); NOT captured from a real account.
// Every name and ID in it is made up.
//
// Bearer API key. Projects and operations page with limit and cursor
// (pagination.cursor is the last ID read). Errors are { code, message }.

const ORIGIN = 'https://console.neon.tech';
const KEY = 'napi_recorded';

const createNeonApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00Z`;
  const project = (k) => ({ id: `p-${String(k).padStart(4, '0')}`, name: `Project ${k}`, region_id: 'aws-eu-central-1', platform_id: 'aws', provisioner: 'k8s-neonvm', pg_version: k % 2 ? 17 : 16, proxy_host: 'eu-central-1.aws.neon.tech', org_id: 'org-recorded', owner_id: 'u-1', store_passwords: true, history_retention_seconds: 86400, active_time: 3600 * k, cpu_used_sec: 120, synthetic_storage_size: 31000000, creation_source: 'console', created_at: t(1 + (k % 20)), updated_at: t(2 + (k % 20)) });
  const projects = Array.from({ length: 101 }, (_, k) => project(k + 1));
  const ops = { 'p-0001': [{ id: 'op-1a', action: 'create_branch' }, { id: 'op-1b', action: 'start_compute' }] };
  const page = (list, req) => {
    const lim = Number(req.query.get('limit') || 10);
    const cur = req.query.get('cursor');
    const from = cur ? list.findIndex((x) => x.id === cur) + 1 : 0;
    const items = list.slice(from, from + lim);
    return { items, pagination: { cursor: items.length ? items[items.length - 1].id : cur } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { code: '', message: 'authorization failed' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'RESOURCE_EXHAUSTED', message: 'Too many requests' } };
    if (req.path === '/api/v2/projects') { const p = page(projects, req); return { json: { projects: p.items, pagination: p.pagination } }; }
    const m = req.path.match(/^\/api\/v2\/projects\/(p-\d+)\/(branches|endpoints|operations)$/) || [];
    const pid = m[1];
    if (m[2] === 'branches') {
      const list = [{ id: `br-${pid}`, project_id: pid, name: 'main', current_state: 'ready', default: true, protected: false, logical_size: 30425088, creation_source: 'console', created_at: t(1), updated_at: t(3) }];
      if (pid === 'p-0001') list.push({ id: 'br-dev', project_id: pid, parent_id: `br-${pid}`, name: 'dev', current_state: 'ready', default: false, protected: false, logical_size: 30425088, creation_source: 'console', created_at: t(4), updated_at: t(4) });
      return { json: { branches: list } };
    }
    if (m[2] === 'endpoints') return { json: { endpoints: [{ id: `ep-${pid}`, project_id: pid, branch_id: `br-${pid}`, host: `ep-${pid}.eu-central-1.aws.neon.tech`, region_id: 'aws-eu-central-1', type: 'read_write', current_state: 'idle', autoscaling_limit_min_cu: 0.25, autoscaling_limit_max_cu: 2, suspend_timeout_seconds: 0, pooler_enabled: false, disabled: false, last_active: t(5), created_at: t(1), updated_at: t(5) }] } };
    if (m[2] === 'operations') {
      const list = (ops[pid] || [{ id: `op-${pid}`, action: 'create_timeline' }]).map((o) => ({ ...o, project_id: pid, branch_id: `br-${pid}`, status: 'finished', failures_count: 0, total_duration_ms: 812, created_at: t(1), updated_at: t(1) }));
      const p = page(list, req); return { json: { operations: p.items, pagination: p.pagination } };
    }
    const d = req.path.match(/^\/api\/v2\/projects\/(p-\d+)\/branches\/([\w-]+)\/databases$/);
    if (d) return { json: { databases: [{ id: d[2] === 'br-dev' ? 2 : 1, branch_id: d[2], name: 'neondb', owner_name: 'neondb_owner', created_at: t(1), updated_at: t(1) }] } };
    return { status: 404, json: { code: '', message: 'not found' } };
  };
  const advance = () => { projects.push(project(102)); ops['p-0001'].push({ id: 'op-1c', action: 'suspend_compute' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createNeonApi, ORIGIN };
