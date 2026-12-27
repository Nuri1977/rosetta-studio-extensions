'use strict';
// Recorded Temporal HTTP API for the tests, written by hand in the shape of
// Temporal's HTTP API (the frontend's /api/v1, as in the temporalio/api
// OpenAPI definition); NOT captured from a real service. Every workflow in it
// is made up.
//
// Authorization: Bearer <key>. Lists page with pageSize (maximumPageSize for
// schedules) and an opaque nextPageToken, empty on the last page; 64-bit
// numbers are strings and enums are full names.

const ORIGIN = 'https://temporal.example.com:7243';
const KEY = 'tmprl_recorded_key';
const T0 = Date.parse('2026-12-20T00:00:00Z');
const at = (m) => new Date(T0 + m * 60000).toISOString();

const createTemporalApi = () => {
  let calls = 0;
  const queries = [];
  const wf = (k, status = 'COMPLETED') => ({ execution: { workflowId: `order-${k}`, runId: `run-${String(k).padStart(4, '0')}` }, type: { name: k % 3 ? 'OrderWorkflow' : 'RefundWorkflow' }, startTime: at(k * 30), closeTime: status === 'RUNNING' ? null : at(k * 30 + 2), status: `WORKFLOW_EXECUTION_STATUS_${status}`, historyLength: String(20 + k % 5), executionTime: at(k * 30), memo: { fields: {} }, searchAttributes: { indexedFields: { CustomerId: { metadata: { encoding: 'anNvbi9wbGFpbg==' }, data: 'ImMtMSI=' } } }, taskQueue: 'orders', stateTransitionCount: String(10 + k % 4), historySizeBytes: String(4000 + k), parentExecution: k % 10 ? undefined : { workflowId: 'batch-1', runId: 'run-b' }, rootExecution: { workflowId: k % 10 ? `order-${k}` : 'batch-1', runId: 'x' } });
  const workflows = Array.from({ length: 230 }, (_, i) => wf(i + 1, i === 229 ? 'RUNNING' : 'COMPLETED'));
  const namespaces = [{ namespaceInfo: { name: 'default', state: 'NAMESPACE_STATE_REGISTERED', description: 'Default namespace', ownerEmail: '', id: 'ns-1', capabilities: { eagerWorkflowStart: true } }, config: { workflowExecutionRetentionTtl: '259200s' }, replicationConfig: { activeClusterName: 'active' }, isGlobalNamespace: false }, { namespaceInfo: { name: 'billing', state: 'NAMESPACE_STATE_REGISTERED', description: '', ownerEmail: 'ops@example.com', id: 'ns-2' }, config: { workflowExecutionRetentionTtl: '604800s' }, replicationConfig: { activeClusterName: 'active' }, isGlobalNamespace: false }];
  const schedules = [{ scheduleId: 'nightly-report', memo: { fields: {} }, searchAttributes: {}, info: { spec: { cronString: ['0 2 * * *'] }, workflowType: { name: 'ReportWorkflow' }, notes: 'Nightly sales report', paused: false, recentActions: [{ scheduleTime: '2026-12-27T02:00:00Z', actualTime: '2026-12-27T02:00:01Z' }], futureActionTimes: ['2026-12-28T02:00:00Z'] } }];
  const token = (n) => Buffer.from(JSON.stringify({ o: n })).toString('base64');
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { code: 16, message: 'Request unauthorized.', details: [] } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { code: 14, message: 'service unavailable' } };
    const size = Number(req.query.get('pageSize') || req.query.get('maximumPageSize') || 1000);
    const from = req.query.get('nextPageToken') ? JSON.parse(Buffer.from(req.query.get('nextPageToken'), 'base64')).o : 0;
    const page = (rows, field) => ({ json: { [field]: rows.slice(from, from + size), nextPageToken: from + size < rows.length ? token(from + size) : '' } });
    switch (req.path) {
      case '/api/v1/namespaces/default': return { json: namespaces[0] };
      case '/api/v1/namespaces': return page(namespaces, 'namespaces');
      case '/api/v1/namespaces/default/workflows': {
        const q = req.query.get('query') || '';
        queries.push(q);
        const since = q.match(/^StartTime >= "([^"]+)"/);
        const rows = workflows.filter((w) => !since || Date.parse(w.startTime) >= Date.parse(since[1])).sort((a, b) => a.startTime.localeCompare(b.startTime));
        return page(rows, 'executions');
      }
      case '/api/v1/namespaces/default/schedules': return page(schedules, 'schedules');
      default: return { status: 404, json: { code: 5, message: 'Not Found' } };
    }
  };
  const advance = () => { workflows[229] = wf(230, 'FAILED'); workflows.push(wf(231, 'RUNNING')); schedules[0].info.paused = true; };
  return { handler, key: KEY, advance, queries };
};

module.exports = { createTemporalApi, ORIGIN };
