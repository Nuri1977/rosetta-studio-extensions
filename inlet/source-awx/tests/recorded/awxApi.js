'use strict';
// Recorded AWX REST API v2 for the tests, written by hand in the shape of
// AWX's API documentation (ansible.readthedocs.io/projects/awx, the browsable
// /api/v2/); NOT captured from a real server. Every name in it is made up.
//
// Bearer token. Lists answer { count, next, previous, results }, with next
// as a path such as /api/v2/jobs/?page=2.

const ORIGIN = 'https://awx.example.com';
const TOKEN = 'awx_recorded_token';

const createAwxApi = () => {
  let calls = 0;
  const t = (d) => ({ created: `2026-12-${d}T10:00:00.000000Z`, modified: `2026-12-${d}T11:00:00.000000Z` });
  const job = (k, d, status) => ({ id: k, name: k % 2 ? 'Deploy web' : 'Patch hosts', job_type: 'run', launch_type: 'manual', status, failed: status === 'failed', started: `2026-12-${d}T10:00:00.000000Z`, finished: `2026-12-${d}T10:02:00.000000Z`, elapsed: 120.5, job_template: k % 2 ? 7 : 8, inventory: 1, project: 3, organization: 1, playbook: 'site.yml', limit: '', ...t(d) });
  const data = {
    '/api/v2/organizations/': [{ id: 1, name: 'Default', description: '', max_hosts: 0, ...t('01') }],
    '/api/v2/inventories/': [{ id: 1, name: 'Prod', description: '', organization: 1, kind: '', total_hosts: 3, hosts_with_active_failures: 1, total_groups: 2, has_inventory_sources: false, ...t('02') }],
    '/api/v2/hosts/': [1, 2, 3].map((k) => ({ id: k, name: `web-${k}.example.com`, description: '', inventory: 1, enabled: k !== 3, instance_id: '', last_job: 20 + k, has_active_failures: k === 2, ...t('03') })),
    '/api/v2/projects/': [{ id: 3, name: 'Playbooks', description: '', organization: 1, scm_type: 'git', scm_url: 'https://git.example.com/ops/playbooks.git', scm_branch: 'main', status: 'successful', last_job_run: '2026-12-20T10:00:00.000000Z', last_job_failed: false, ...t('04') }],
    '/api/v2/job_templates/': [7, 8].map((id) => ({ id, name: id === 7 ? 'Deploy web' : 'Patch hosts', description: '', job_type: 'run', organization: 1, inventory: 1, project: 3, playbook: 'site.yml', status: 'successful', last_job_run: '2026-12-20T10:00:00.000000Z', last_job_failed: false, ...t('05') })),
    '/api/v2/jobs/': Array.from({ length: 205 }, (_, i) => job(i + 1, String(10 + (i % 10)).padStart(2, '0'), i % 7 ? 'successful' : 'failed')),
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { detail: 'Authentication credentials were not provided.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Too many requests' } };
    if (req.path === '/api/v2/me/') return { json: { count: 1, next: null, previous: null, results: [{ id: 1, username: 'inlet' }] } };
    let rows = data[req.path];
    if (!rows) return { status: 404, json: { detail: 'Not found.' } };
    const since = req.query.get('modified__gte');
    if (since) rows = rows.filter((r) => r.modified >= since.replace('Z', '').slice(0, 19));
    const by = req.query.get('order_by') || 'id';
    rows = [...rows].sort((a, b) => (a[by] < b[by] ? -1 : a[by] > b[by] ? 1 : a.id - b.id));
    const size = Number(req.query.get('page_size') || 25);
    const p = Number(req.query.get('page') || 1);
    const qs = new URLSearchParams(req.query); qs.set('page', String(p + 1));
    return { json: { count: rows.length, next: p * size < rows.length ? `${req.path}?${qs}` : null, previous: null, results: rows.slice((p - 1) * size, p * size) } };
  };
  const advance = () => { data['/api/v2/jobs/'].push(job(206, '26', 'running')); data['/api/v2/jobs/'][0] = { ...data['/api/v2/jobs/'][0], status: 'failed', failed: true, modified: '2026-12-26T12:00:00.000000Z' }; data['/api/v2/hosts/'][2].enabled = true; };
  return { handler, key: TOKEN, advance };
};

module.exports = { createAwxApi, ORIGIN };
