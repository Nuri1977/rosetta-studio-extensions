'use strict';
// Recorded n8n public API v1 for the tests, written by hand in the shape of
// n8n's API reference (docs.n8n.io/api/api-reference/); NOT captured from a
// real instance. Every workflow and user in it is made up.
//
// X-N8N-API-KEY header. Lists answer { data, nextCursor }, paged with
// limit and cursor.

const ORIGIN = 'https://n8n.example.com';
const KEY = 'n8n_api_recorded';

const createN8nApi = () => {
  let calls = 0;
  const exec = (k) => ({ id: k, finished: k % 5 !== 0, mode: 'trigger', retryOf: null, retrySuccessId: null, startedAt: `2026-12-26T10:${String(k % 60).padStart(2, '0')}:00.000Z`, stoppedAt: `2026-12-26T10:${String(k % 60).padStart(2, '0')}:05.000Z`, workflowId: k % 2 ? 'wf1' : 'wf2', waitTill: null, status: k % 5 ? 'success' : 'error' });
  const data = {
    '/api/v1/workflows': [{ id: 'wf1', name: 'Sync leads', active: true, isArchived: false, createdAt: '2026-11-01T10:00:00.000Z', updatedAt: '2026-12-20T10:00:00.000Z', tags: [{ id: 't1', name: 'sales' }], nodes: [{ name: 'Schedule', type: 'n8n-nodes-base.scheduleTrigger' }], settings: { executionOrder: 'v1' } }, { id: 'wf2', name: 'Nightly report', active: false, isArchived: false, createdAt: '2026-11-02T10:00:00.000Z', updatedAt: '2026-12-21T10:00:00.000Z', tags: [], nodes: [], settings: {} }],
    '/api/v1/executions': Array.from({ length: 260 }, (_, i) => exec(260 - i)),
    '/api/v1/tags': [{ id: 't1', name: 'sales', createdAt: '2026-11-01T10:00:00.000Z', updatedAt: '2026-11-01T10:00:00.000Z' }],
    '/api/v1/users': [{ id: 'u-1', email: 'owner@example.com', firstName: 'Ana', lastName: 'Owner', isPending: false, createdAt: '2026-10-01T10:00:00.000Z', updatedAt: '2026-10-01T10:00:00.000Z', role: 'global:owner' }],
  };
  const handler = (req) => {
    if (req.headers['x-n8n-api-key'] !== KEY) return { status: 401, json: { message: 'unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const rows = data[req.path];
    if (!rows) return { status: 404, json: { message: 'not found' } };
    const limit = Number(req.query.get('limit') || 100);
    const offset = Number(req.query.get('cursor') ? Buffer.from(req.query.get('cursor'), 'base64').toString() : 0);
    const end = offset + limit;
    return { json: { data: rows.slice(offset, end), nextCursor: end < rows.length ? Buffer.from(String(end)).toString('base64') : null } };
  };
  const advance = () => { data['/api/v1/executions'].unshift(exec(261)); data['/api/v1/workflows'][1].active = true; };
  return { handler, key: KEY, advance };
};

module.exports = { createN8nApi, ORIGIN };
