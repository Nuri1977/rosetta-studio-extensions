'use strict';
// Recorded Rundeck API for the tests, written by hand in the shape of
// Rundeck's API documentation (docs.rundeck.com/docs/api); NOT captured from a
// real server. Every name in it is made up.
//
// X-Rundeck-Auth-Token: <token>. Projects and jobs are plain arrays;
// executions are { paging: { count, total, offset, max }, executions } with
// max, offset and begin (earliest end time). Errors are { error, errorCode, message }.

const ORIGIN = 'https://rundeck.example.com';
const TOKEN = 'ExampleRundeckToken00000000000000';
const HOUR = 3600 * 1000;

const createRundeckApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * 24 * HOUR;
  const at = (t) => ({ unixtime: t, date: new Date(t).toISOString().replace(/\.\d+Z$/, 'Z') });
  const projects = [{ name: 'ops', label: 'Ops', description: 'Operations', url: `${ORIGIN}/api/41/project/ops` }, { name: 'data team', label: '', description: '', url: `${ORIGIN}/api/41/project/data%20team` }];
  const jobs = { ops: [1, 2].map((k) => ({ id: `job-${k}`, name: `backup-${k}`, group: 'nightly', project: 'ops', description: '', enabled: true, scheduled: k === 1, scheduleEnabled: true, permalink: `${ORIGIN}/project/ops/job/show/job-${k}` })), 'data team': [] };
  const ex = (p, k) => ({ id: k + 1, href: '', permalink: '', status: k === 0 ? 'running' : k % 7 ? 'succeeded' : 'failed', project: p, user: 'admin', serverUUID: 'srv-1', 'date-started': at(T0 + k * 60000), ...(k === 0 ? {} : { 'date-ended': at(T0 + k * 60000 + 30000) }), job: { id: 'job-1', name: 'backup-1', group: 'nightly' }, description: 'backup', argstring: null, successfulNodes: ['localhost'], failedNodes: k % 7 ? [] : ['web1'] });
  const execs = { ops: Array.from({ length: 1203 }, (_, k) => ex('ops', k)), 'data team': [] };
  const handler = (req) => {
    if (req.headers['x-rundeck-auth-token'] !== TOKEN) return { status: 403, json: { error: true, apiversion: 41, errorCode: 'unauthorized', message: '(Token:Exam****) is not authorized for: /api/41/projects' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: true, message: 'Too many requests' } };
    if (req.path === '/api/41/projects') return { json: projects };
    let m = req.path.match(/^\/api\/41\/project\/([^/]+)\/jobs$/);
    if (m && jobs[decodeURIComponent(m[1])]) return { json: jobs[decodeURIComponent(m[1])] };
    m = req.path.match(/^\/api\/41\/project\/([^/]+)\/executions$/);
    if (m && execs[decodeURIComponent(m[1])]) {
      let all = [...execs[decodeURIComponent(m[1])]].reverse();
      const begin = req.query.get('begin');
      if (begin) all = all.filter((e) => e['date-ended'] && e['date-ended'].unixtime >= Date.parse(begin));
      const max = Number(req.query.get('max') || 20);
      const offset = Number(req.query.get('offset') || 0);
      const out = all.slice(offset, offset + max);
      return { json: { paging: { count: out.length, total: all.length, offset, max }, executions: out } };
    }
    return { status: 404, json: { error: true, message: 'Not found' } };
  };
  const advance = () => {
    execs.ops.push(ex('ops', 5000));
    execs.ops[0] = { ...execs.ops[0], status: 'succeeded', 'date-ended': at(Date.now()) };
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createRundeckApi, ORIGIN };
