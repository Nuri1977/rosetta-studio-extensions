'use strict';
// Recorded Windmill REST API for the tests, written by hand in the shape of
// Windmill's OpenAPI documentation (app.windmill.dev/openapi.html); NOT
// captured from a real server. Every record in it is made up.
//
// Bearer token. Lists are plain arrays under /api/w/{workspace}/..., paged
// with page (from 1) and per_page; completed jobs take
// created_or_started_after and order_desc.

const ORIGIN = 'https://windmill.example.com';
const TOKEN = 'wmRecordedToken01';
const WS = 'demo';

const createWindmillApi = () => {
  let calls = 0;
  const perms = {};
  const job = (n, at, ok) => ({ id: `018f0000-0000-7000-8000-00000000000${n}`, workspace_id: WS, created_by: 'alice', created_at: at, started_at: at, duration_ms: 1200 * n, success: ok, canceled: false, job_kind: 'script', script_path: 'f/etl/load_orders', script_hash: `abc${n}`, schedule_path: 'f/etl/nightly', permissioned_as: 'u/alice', is_flow_step: false, parent_job: null, language: 'python3', tag: 'python3', mem_peak: 51200, is_skipped: false, args: { day: '2026-12-20' }, result: { rows: n } });
  const data = {
    'scripts/list': [{ workspace_id: WS, hash: 'abc123', path: 'f/etl/load_orders', summary: 'Load orders', description: '', created_by: 'alice', created_at: '2026-12-01T09:00:00.000Z', archived: false, extra_perms: perms, starred: false, kind: 'script', language: 'python3', draft_only: false, has_draft: false, tag: null }, { workspace_id: WS, hash: 'def456', path: 'u/bob/hello', summary: 'Hello', description: 'Says hello', created_by: 'bob', created_at: '2026-12-02T09:00:00.000Z', archived: false, extra_perms: perms, starred: true, kind: 'script', language: 'deno', draft_only: false, has_draft: true, tag: null }, { workspace_id: WS, hash: 'ghi789', path: 'f/etl/notify', summary: 'Notify', description: '', created_by: 'alice', created_at: '2026-12-03T09:00:00.000Z', archived: false, extra_perms: perms, starred: false, kind: 'script', language: 'bun', draft_only: false, has_draft: false, tag: null }],
    'flows/list': [{ workspace_id: WS, path: 'f/etl/daily', summary: 'Daily ETL', description: '', edited_by: 'alice', edited_at: '2026-12-05T09:00:00.000Z', archived: false, extra_perms: perms, starred: false, draft_only: false, has_draft: false }],
    'apps/list': [{ id: 7, workspace_id: WS, path: 'f/ops/dashboard', summary: 'Ops dashboard', version: 3, edited_at: '2026-12-06T09:00:00.000Z', extra_perms: perms, starred: false, execution_mode: 'viewer' }],
    'schedules/list': [{ workspace_id: WS, path: 'f/etl/nightly', edited_by: 'alice', edited_at: '2026-12-04T09:00:00.000Z', schedule: '0 0 2 * * *', timezone: 'Europe/Skopje', enabled: true, script_path: 'f/etl/load_orders', is_flow: false, args: { day: null }, extra_perms: perms, email: 'alice@example.com', error: null, summary: 'Nightly load' }],
    'resources/list': [{ workspace_id: WS, path: 'f/etl/warehouse', description: 'Warehouse', resource_type: 'postgresql', is_oauth: false, is_linked: false, is_refreshed: false, is_expired: false, extra_perms: perms }],
    'variables/list': [{ workspace_id: WS, path: 'f/etl/api_key', is_secret: true, description: 'API key', account: null, is_oauth: false, extra_perms: perms, is_expired: false, refresh_error: null, is_linked: false, is_refreshed: false, expires_at: null }],
  };
  const jobs = [job(1, '2026-12-20T02:00:00.000Z', true), job(2, '2026-12-21T02:00:00.000Z', false), job(3, '2026-12-22T02:00:00.000Z', true)];
  const users = [{ workspace_id: WS, email: 'alice@example.com', username: 'alice', is_admin: true, operator: false, disabled: false, created_at: '2026-11-01T09:00:00.000Z', role: 'Admin' }, { workspace_id: WS, email: 'bob@example.com', username: 'bob', is_admin: false, operator: false, disabled: false, created_at: '2026-11-02T09:00:00.000Z', role: 'Developer' }];
  const pageOf = (req, list) => { const per = Number(req.query.get('per_page') || 30); const p = Number(req.query.get('page') || 1); return { json: list.slice((p - 1) * per, p * per) }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, text: 'Unauthorized: invalid token' };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const m = req.path.match(/^\/api\/w\/([^/]+)\/(.+)$/);
    if (!m || m[1] !== WS) return { status: 404, text: 'workspace not found' };
    if (m[2] === 'users/whoami') return { json: users[0] };
    if (m[2] === 'users/list') return { json: users };
    if (m[2] === 'jobs/completed/list') {
      const after = req.query.get('created_or_started_after');
      const list = jobs.filter((j) => !after || Date.parse(j.created_at) >= Date.parse(after)).sort((a, b) => (req.query.get('order_desc') === 'false' ? 1 : -1) * a.created_at.localeCompare(b.created_at));
      return pageOf(req, list);
    }
    if (data[m[2]]) return pageOf(req, data[m[2]]);
    return { status: 404, text: 'not found' };
  };
  const advance = () => { jobs.push(job(4, '2026-12-23T02:00:00.000Z', true)); data['flows/list'].push({ workspace_id: WS, path: 'f/etl/weekly', summary: 'Weekly ETL', description: '', edited_by: 'bob', edited_at: '2026-12-22T09:00:00.000Z', archived: false, extra_perms: perms, starred: false, draft_only: false, has_draft: false }); };
  return { handler, token: TOKEN, workspace: WS, advance };
};

module.exports = { createWindmillApi, ORIGIN };
