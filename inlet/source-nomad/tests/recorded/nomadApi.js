'use strict';
// Recorded Nomad HTTP API v1 for the tests, written by hand in the shape of
// Nomad's API documentation (developer.hashicorp.com/nomad/api-docs); NOT
// captured from a real cluster. Every name and ID in it is made up.
//
// X-Nomad-Token header. Lists page with per_page and next_token, and give the
// next page's token in the X-Nomad-NextToken header. Times are nanoseconds.

const ORIGIN = 'https://nomad.example.com';
const TOKEN = 'nomad_recorded';

const createNomadApi = () => {
  let calls = 0;
  const ns = (k) => 1790000000000000000 + k * 60000000000;
  const job = (k) => ({ ID: `job-${k}`, ParentID: '', Name: `job-${k}`, Namespace: k === 2 ? 'prod' : 'default', Datacenters: ['dc1'], Type: 'service', Priority: 50, Periodic: false, ParameterizedJob: false, Stop: false, Status: 'running', StatusDescription: '', JobSummary: { Summary: { web: { Running: 1 } } }, CreateIndex: 10 + k, ModifyIndex: 20 + k, JobModifyIndex: 20 + k, SubmitTime: ns(k) });
  const jobs = [1, 2].map(job);
  const nodes = [{ ID: 'n-1', Name: 'client-1', Datacenter: 'dc1', NodeClass: '', NodePool: 'default', Address: '10.0.0.11', Version: '1.7.2', Status: 'ready', StatusDescription: '', Drain: false, SchedulingEligibility: 'eligible', Drivers: { docker: { Detected: true, Healthy: true } }, LastDrain: null, CreateIndex: 5, ModifyIndex: 9 }];
  const alloc = (k) => ({ ID: `a-${String(k).padStart(3, '0')}`, EvalID: `e-${k}`, Name: `job-1.web[${k}]`, Namespace: 'default', NodeID: 'n-1', NodeName: 'client-1', JobID: 'job-1', JobVersion: 0, TaskGroup: 'web', DesiredStatus: 'run', ClientStatus: k === 3 ? 'failed' : 'running', ClientDescription: '', DeploymentStatus: { Healthy: true }, TaskStates: { web: { State: 'running' } }, CreateIndex: 100 + k, ModifyIndex: 200 + k, CreateTime: ns(k), ModifyTime: ns(k + 1) });
  const allocs = Array.from({ length: 201 }, (_, k) => alloc(k + 1));
  const deployments = [{ ID: 'd-1', Namespace: 'default', JobID: 'job-1', JobVersion: 0, Status: 'successful', StatusDescription: 'Deployment completed successfully', TaskGroups: { web: { DesiredTotal: 1, HealthyAllocs: 1 } }, CreateIndex: 30, ModifyIndex: 40 }];
  const evals = [{ ID: 'e-1', Namespace: 'default', Priority: 50, Type: 'service', TriggeredBy: 'job-register', JobID: 'job-1', NodeID: '', DeploymentID: 'd-1', Status: 'complete', StatusDescription: '', CreateIndex: 11, ModifyIndex: 12, CreateTime: ns(1), ModifyTime: ns(2) }];
  const page = (list, req) => {
    const size = Number(req.query.get('per_page') || 0) || list.length;
    const from = req.query.get('next_token') ? list.findIndex((r) => r.ID === req.query.get('next_token')) : 0;
    const rows = list.slice(from, from + size);
    const next = list[from + size];
    return { json: rows, headers: next ? { 'x-nomad-nexttoken': next.ID } : {} };
  };
  const handler = (req) => {
    if (req.headers['x-nomad-token'] !== TOKEN) return { status: 403, text: 'Permission denied' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    if (req.path === '/v1/agent/self') return { json: { config: { Region: 'global', Version: { Version: '1.7.2' } }, member: { Name: 'server-1' } } };
    const nsq = req.query.get('namespace');
    const inNs = (list) => (nsq && nsq !== '*' ? list.filter((r) => r.Namespace === nsq) : list);
    if (req.path === '/v1/jobs') return page(inNs(jobs), req);
    if (req.path === '/v1/nodes') return page(nodes, req);
    if (req.path === '/v1/allocations') return page(inNs(allocs), req);
    if (req.path === '/v1/deployments') return page(inNs(deployments), req);
    if (req.path === '/v1/evaluations') return page(inNs(evals), req);
    return { status: 404, text: 'Invalid URL' };
  };
  const advance = () => { jobs.push(job(3)); allocs.push(alloc(202)); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createNomadApi, ORIGIN };
