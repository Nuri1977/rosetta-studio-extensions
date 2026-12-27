'use strict';
// Recorded Argo Server REST API for the tests, written by hand in the shape of
// Argo Workflows' API reference (swagger for /api/v1); NOT captured from a
// real server. Every workflow in it is made up.
//
// Authorization: Bearer <token>. Lists page with listOptions.limit and
// listOptions.continue and answer { metadata: { continue? }, items }, where
// items is null when the list is empty.

const ORIGIN = 'https://argo.example.com';
const TOKEN = 'eyJhbGciOiJSUzI1NiJ9.recorded';

const createArgoApi = () => {
  let calls = 0;
  const wf = (k, phase = 'Succeeded') => ({ metadata: { name: `etl-${k}`, generateName: 'etl-', namespace: 'argo', uid: `wf-${String(k).padStart(4, '0')}`, resourceVersion: String(1000 + k), creationTimestamp: '2026-12-26T10:00:00Z', labels: { 'workflows.argoproj.io/completed': String(phase !== 'Running'), 'workflows.argoproj.io/phase': phase } }, spec: { entrypoint: 'main', workflowTemplateRef: k % 2 ? { name: 'etl' } : undefined }, status: { phase, startedAt: '2026-12-26T10:00:00Z', finishedAt: phase === 'Running' ? null : '2026-12-26T10:05:00Z', progress: phase === 'Running' ? '1/3' : '3/3', estimatedDuration: 300, resourcesDuration: { cpu: 45, memory: 90 }, message: phase === 'Failed' ? 'child failed' : undefined } });
  const workflows = Array.from({ length: 130 }, (_, i) => wf(i + 1, i === 129 ? 'Running' : 'Succeeded'));
  const templates = [{ metadata: { name: 'etl', namespace: 'argo', uid: 'wt-1', creationTimestamp: '2026-11-01T09:00:00Z', labels: { team: 'data' } }, spec: { entrypoint: 'main', arguments: { parameters: [{ name: 'date', value: 'today' }] }, templates: [{ name: 'main', steps: [[{ name: 'extract', template: 'extract' }]] }, { name: 'extract', container: { image: 'python:3.12' } }] } }];
  const crons = [{ metadata: { name: 'nightly', namespace: 'argo', uid: 'cw-1', creationTimestamp: '2026-11-02T09:00:00Z' }, spec: { schedule: '0 2 * * *', timezone: 'Europe/Skopje', suspend: false, concurrencyPolicy: 'Forbid', workflowSpec: { workflowTemplateRef: { name: 'etl' } } }, status: { lastScheduledTime: '2026-12-27T01:00:00Z', active: null, succeeded: 40, failed: 1 } }, { metadata: { name: 'weekly', namespace: 'argo', uid: 'cw-2', creationTimestamp: '2026-11-03T09:00:00Z' }, spec: { schedules: ['0 3 * * 1', '0 3 * * 4'], suspend: true, workflowSpec: { entrypoint: 'main' } }, status: {} }];
  const archived = [];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { code: 16, message: 'token not valid. see https://argo-workflows.readthedocs.io/en/latest/faq/' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { code: 14, message: 'unavailable' } };
    const limit = Number(req.query.get('listOptions.limit') || 0);
    const from = Number(req.query.get('listOptions.continue') || 0);
    const list = (rows) => {
      const page = limit ? rows.slice(from, from + limit) : rows.slice(from);
      const next = limit && from + limit < rows.length ? String(from + limit) : undefined;
      return { json: { metadata: { resourceVersion: '5000', ...(next ? { continue: next } : {}) }, items: page.length ? page : null } };
    };
    switch (req.path) {
      case '/api/v1/workflows/argo': return list(workflows);
      case '/api/v1/workflow-templates/argo': return list(templates);
      case '/api/v1/cron-workflows/argo': return list(crons);
      case '/api/v1/archived-workflows': return req.query.get('namespace') === 'argo' ? list(archived) : list([]);
      default: return { status: 404, json: { code: 5, message: 'Not Found' } };
    }
  };
  const advance = () => { archived.push(workflows.shift()); workflows[128] = wf(130, 'Failed'); workflows.push(wf(131, 'Running')); crons[0].status.succeeded = 41; };
  return { handler, token: TOKEN, advance };
};

module.exports = { createArgoApi, ORIGIN };
