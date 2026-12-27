'use strict';
// Recorded Kestra API v1 for the tests, written by hand in the shape of
// Kestra's API reference (kestra.io/docs/api-reference); NOT captured from a
// real server. Every record in it is made up.
//
// Basic sign-in. Searches answer { results, total }, paged with page (from 1)
// and size, under /api/v1/{tenant}/...; executions take startDate and sort.

const ORIGIN = 'https://kestra.example.com';
const USER = 'admin@example.com';
const PASS = 'kestraRecordedPass01';

const createKestraApi = () => {
  let calls = 0;
  const exe = (n, start, current) => ({ id: `exec${n}`, namespace: 'company.etl', flowId: 'daily', flowRevision: 2, labels: [{ key: 'team', value: 'data' }], inputs: { day: '2026-12-20' }, state: { current, startDate: start, endDate: current === 'RUNNING' ? null : start.replace('T02:00', 'T02:01'), duration: 'PT1M', histories: [{ state: 'CREATED', date: start }, { state: current, date: start }] }, trigger: { id: 'schedule', type: 'io.kestra.plugin.core.trigger.Schedule' }, originalId: `exec${n}` });
  const flows = [{ id: 'daily', namespace: 'company.etl', revision: 2, description: 'Daily load', disabled: false, deleted: false, labels: [{ key: 'team', value: 'data' }], inputs: [{ id: 'day', type: 'STRING' }], tasks: [{ id: 'load', type: 'io.kestra.plugin.scripts.python.Script' }], triggers: [{ id: 'schedule', type: 'io.kestra.plugin.core.trigger.Schedule', cron: '0 2 * * *' }] }, { id: 'hello', namespace: 'company.team', revision: 1, description: null, disabled: false, deleted: false, labels: [], inputs: [], tasks: [{ id: 'log', type: 'io.kestra.plugin.core.log.Log' }], triggers: [] }];
  const executions = [exe(1, '2026-12-20T02:00:00.000Z', 'SUCCESS'), exe(2, '2026-12-21T02:00:00.000Z', 'FAILED'), exe(3, '2026-12-22T02:00:00.000Z', 'SUCCESS')];
  const triggers = [{ abstractTrigger: { id: 'schedule', type: 'io.kestra.plugin.core.trigger.Schedule', cron: '0 2 * * *' }, triggerContext: { tenantId: 'main', namespace: 'company.etl', flowId: 'daily', triggerId: 'schedule', date: '2026-12-22T02:00:00.000Z', nextExecutionDate: '2026-12-23T02:00:00.000Z', executionId: null, disabled: false } }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 401, json: { message: 'Invalid credentials' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const m = req.path.match(/^\/api\/v1\/main\/(.+)$/);
    if (!m) return { status: 404, json: { message: 'Not Found' } };
    const size = Number(req.query.get('size') || 10);
    const page = Number(req.query.get('page') || 1);
    const paged = (list) => ({ json: { results: list.slice((page - 1) * size, page * size), total: list.length } });
    if (m[1] === 'flows/search') return paged(flows);
    if (m[1] === 'triggers/search') return paged(triggers);
    if (m[1] === 'flows/distinct-namespaces') return { json: [...new Set(flows.map((f) => f.namespace))] };
    if (m[1] === 'executions/search') {
      const from = req.query.get('startDate');
      if (req.query.get('sort') !== 'state.startDate:asc') return { status: 400, json: { message: 'sort' } };
      return paged(executions.filter((e) => !from || Date.parse(e.state.startDate) >= Date.parse(from)).sort((a, b) => a.state.startDate.localeCompare(b.state.startDate)));
    }
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => { executions.push(exe(4, '2026-12-23T02:00:00.000Z', 'RUNNING')); flows.push({ id: 'weekly', namespace: 'company.ops', revision: 1, description: 'Weekly', disabled: true, deleted: false, labels: [], inputs: [], tasks: [], triggers: [] }); };
  return { handler, user: USER, pass: PASS, advance };
};

module.exports = { createKestraApi, ORIGIN };
