'use strict';
// Recorded Scalr API (v3, JSON:API) for the tests, written by hand in the
// shape of Scalr's API reference (docs.scalr.io/reference); NOT captured from
// a real account. Every name in it is made up.
//
// Bearer token on https://<account>.scalr.io/api/iacp/v3. Lists answer
// { data: [{ id, type, attributes, relationships }], meta: { pagination } }
// and take page[number] and page[size]; runs take filter[workspace].
// Errors are { errors: [{ status, title, detail }] }; one 429 on the way.

const ORIGIN = 'https://acme.scalr.io';
const KEY = 'scalr_recorded_token';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();
const ref = (type, id) => ({ data: id ? { type, id } : null });

const createScalrApi = () => {
  let calls = 0;
  const T0 = Date.now() - 700 * HOUR;
  const environments = ['env-prod', 'env-dev'].map((id, k) => ({ id, type: 'environments', attributes: { name: id.slice(4), status: 'Active', 'cost-estimation-enabled': k === 0, 'created-at': iso(T0) }, relationships: { account: ref('accounts', 'acc-1') } }));
  const workspaces = [];
  for (let k = 1; k <= 104; k += 1) workspaces.push({ id: `ws-${k}`, type: 'workspaces', attributes: { name: `stack-${k}`, 'iac-platform': k % 2 ? 'terraform' : 'opentofu', 'terraform-version': '1.6.6', 'execution-mode': 'remote', 'working-directory': k === 1 ? 'infra' : null, 'auto-apply': k % 3 === 0, 'deletion-protection-enabled': true, 'has-resources': true, type: k % 2 ? 'production' : 'staging', 'vcs-repo': k === 1 ? { identifier: 'acme/infra', branch: 'main' } : null, 'created-at': iso(T0 + k * HOUR) }, relationships: { environment: ref('environments', k % 2 ? 'env-prod' : 'env-dev'), 'current-run': ref('runs', k <= 2 ? `run-${k}` : null), 'vcs-provider': ref('vcs-providers', k === 1 ? 'vcs-1' : null), 'agent-pool': ref('agent-pools', null) } });
  const runs = [];
  const addRun = (id, ws, status) => runs.push({ id, type: 'runs', attributes: { status, source: 'vcs', message: `Run ${id}`, 'is-destroy': false, 'is-dry': status === 'planned', 'error-message': status === 'errored' ? 'Plan failed' : null, 'created-at': iso(Date.now() - runs.length * HOUR) }, relationships: { workspace: ref('workspaces', ws), environment: ref('environments', 'env-prod'), 'created-by': ref('users', 'user-1') } });
  addRun('run-1', 'ws-1', 'applied'); addRun('run-2', 'ws-2', 'errored'); addRun('run-3', 'ws-1', 'planned');
  const tags = [{ id: 'tag-1', type: 'tags', attributes: { name: 'team:platform' }, relationships: {} }];
  const page = (rows, q) => {
    const size = Math.min(Number(q.get('page[size]') || 20), 100);
    const p = Number(q.get('page[number]') || 1);
    const pages = Math.max(1, Math.ceil(rows.length / size));
    return { json: { data: rows.slice((p - 1) * size, p * size), meta: { pagination: { 'current-page': p, 'prev-page': p > 1 ? p - 1 : null, 'next-page': p < pages ? p + 1 : null, 'total-pages': pages, 'total-count': rows.length } } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ status: '401', title: 'Unauthorized', detail: 'Invalid or expired token' }] } };
    if (req.headers.accept !== 'application/vnd.api+json') return { status: 406, json: { errors: [{ status: '406', title: 'Not Acceptable' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: '429', title: 'Too Many Requests' }] } };
    if (req.path === '/api/iacp/v3/environments') return page(environments, req.query);
    if (req.path === '/api/iacp/v3/workspaces') return page(workspaces, req.query);
    if (req.path === '/api/iacp/v3/tags') return page(tags, req.query);
    if (req.path === '/api/iacp/v3/runs') {
      const ws = req.query.get('filter[workspace]');
      if (!ws) return { status: 422, json: { errors: [{ status: '422', title: 'Unprocessable Entity', detail: 'A filter is needed' }] } };
      return page(runs.filter((r) => r.relationships.workspace.data.id === ws), req.query);
    }
    return { status: 404, json: { errors: [{ status: '404', title: 'Not Found' }] } };
  };
  return { key: KEY, handler, advance: () => addRun('run-4', 'ws-104', 'applied') };
};

module.exports = { createScalrApi, ORIGIN };
