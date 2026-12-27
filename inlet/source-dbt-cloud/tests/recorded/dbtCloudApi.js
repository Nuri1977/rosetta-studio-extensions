'use strict';
// Recorded dbt Cloud API for the tests, written by hand in the shape of dbt
// Cloud's API documentation (docs.getdbt.com, Administrative API v2 for the
// account, projects, jobs, runs and users, and v3 for environments); NOT
// captured from a real account. Every project and run in it is made up.
//
// "Authorization: Token …". Lists answer { status, data, extra: { pagination:
// { count, total_count } } }, paged with limit and offset.

const ORIGIN = 'https://cloud.getdbt.com';
const TOKEN = 'dbtc_recordedToken01';
const ACCOUNT = '70403';

const createDbtCloudApi = () => {
  let calls = 0;
  const ok = (data, extra) => ({ json: { status: { code: 200, is_success: true, user_message: 'Success!', developer_message: '' }, data, ...(extra ? { extra } : {}) } });
  const projects = [{ id: 101, account_id: 70403, name: 'analytics', description: 'Main warehouse models', type: 0, state: 1, connection_id: 5, repository_id: 9, dbt_project_subdirectory: null, created_at: '2026-01-10 09:00:00.000000+00:00', updated_at: '2026-11-02 14:00:00.000000+00:00' }];
  const environments = [
    { id: 201, account_id: 70403, project_id: 101, name: 'Development', type: 'development', deployment_type: null, dbt_version: 'latest', use_custom_branch: false, custom_branch: null, credentials_id: null, connection_id: 5, state: 1, created_at: '2026-01-10 09:05:00.000000+00:00', updated_at: '2026-01-10 09:05:00.000000+00:00' },
    { id: 202, account_id: 70403, project_id: 101, name: 'Production', type: 'deployment', deployment_type: 'production', dbt_version: 'latest', use_custom_branch: true, custom_branch: 'main', credentials_id: 33, connection_id: 5, state: 1, created_at: '2026-01-10 09:06:00.000000+00:00', updated_at: '2026-06-01 10:00:00.000000+00:00' },
  ];
  const jobs = [{ id: 301, account_id: 70403, project_id: 101, environment_id: 202, name: 'Nightly build', description: '', job_type: 'scheduled', dbt_version: null, execute_steps: ['dbt build'], triggers: { github_webhook: false, schedule: true }, settings: { threads: 4, target_name: 'prod' }, schedule: { cron: '0 2 * * *', date: { type: 'custom_cron' } }, generate_docs: true, run_generate_sources: false, deactivated: false, state: 1, next_run: '2026-12-28 02:00:00.000000+00:00', created_at: '2026-01-11 08:00:00.000000+00:00', updated_at: '2026-12-01 08:00:00.000000+00:00' }];
  const run = (id, day, status) => ({ id, trigger_id: id + 1000, account_id: 70403, environment_id: 202, project_id: 101, job_definition_id: 301, status, status_humanized: status === 10 ? 'Success' : 'Error', status_message: status === 10 ? null : 'Database Error in model orders', dbt_version: '1.9.0', git_branch: 'main', git_sha: `a1b2c3${id}`, artifacts_saved: true, has_docs_generated: true, has_sources_generated: false, created_at: `2026-12-${day} 02:00:00.000000+00:00`, updated_at: `2026-12-${day} 02:12:00.000000+00:00`, dequeued_at: `2026-12-${day} 02:00:05.000000+00:00`, started_at: `2026-12-${day} 02:00:10.000000+00:00`, finished_at: `2026-12-${day} 02:12:00.000000+00:00`, trigger: { id: id + 1000, cause: 'Kicked off from schedule' }, in_progress: false, is_complete: true, is_success: status === 10, is_error: status === 20, is_cancelled: false, duration: '00:12:00', queued_duration: '00:00:10', run_duration: '00:11:50', href: `https://cloud.getdbt.com/deploy/70403/projects/101/runs/${id}/` });
  const runs = [run(9001, 25, 10), run(9002, 26, 20)];
  const users = [{ id: 11, first_name: 'Ana', last_name: 'Kovač', email: 'ana@example.com', is_active: true, fully_verified: true, last_login: '2026-12-26 08:00:00.000000+00:00', created_at: '2026-01-10 08:59:00.000000+00:00', permissions: [{ id: 1, license_type: 'developer', state: 1 }] }];
  const list = (items, req) => {
    const limit = Number(req.query.get('limit') || 100);
    const offset = Number(req.query.get('offset') || 0);
    const sorted = req.query.get('order_by') === 'id' ? items.slice().sort((a, b) => a.id - b.id) : items;
    return ok(sorted.slice(offset, offset + limit), { filters: { limit, offset }, order_by: req.query.get('order_by') || 'id', pagination: { count: Math.min(limit, sorted.length - offset), total_count: sorted.length } });
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { status: { code: 401, is_success: false, user_message: 'Invalid token.', developer_message: null }, data: null } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: { code: 429, user_message: 'Too many requests' } } };
    const v2 = `/api/v2/accounts/${ACCOUNT}`;
    switch (req.path) {
      case `${v2}/`: return ok({ id: 70403, name: 'Acme Data', plan: 'team', state: 1 });
      case `${v2}/projects/`: return list(projects, req);
      case `/api/v3/accounts/${ACCOUNT}/environments/`: return list(environments, req);
      case `${v2}/jobs/`: return list(jobs, req);
      case `${v2}/runs/`: return list(runs, req);
      case `${v2}/users/`: return list(users, req);
      default: return { status: 404, json: { status: { code: 404, user_message: 'The requested resource was not found.' }, data: null } };
    }
  };
  const advance = () => { runs.push(run(9003, 27, 10)); };
  return { handler, token: TOKEN, account: ACCOUNT, advance };
};

module.exports = { createDbtCloudApi, ORIGIN };
