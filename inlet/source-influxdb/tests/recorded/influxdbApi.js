'use strict';
// Recorded InfluxDB v2 API (/api/v2) for the tests, written by hand in the
// shape of InfluxDB's API documentation (docs.influxdata.com/influxdb/v2/api);
// NOT captured from a real instance. Every name and ID in it is made up.
//
// Authorization: Token <API token>. Organizations, buckets and dashboards page
// with limit and offset; tasks and task runs page with after (an ID), and runs
// take afterTime.

const ORIGIN = 'https://influx.example.com';
const TOKEN = 'influx-recorded';

const createInfluxdbApi = () => {
  let calls = 0;
  const hex = (k) => k.toString(16).padStart(16, '0');
  const orgs = [{ id: hex(1), name: 'acme', description: '', status: 'active', createdAt: '2026-09-01T08:00:00Z', updatedAt: '2026-09-01T08:00:00Z', links: {} }];
  const bucket = (k) => ({ id: hex(100 + k), orgID: hex(1), type: k <= 2 ? 'system' : 'user', name: k === 1 ? '_monitoring' : k === 2 ? '_tasks' : `bucket-${k}`, description: '', rp: '0', schemaType: 'implicit', createdAt: '2026-09-01T08:00:00Z', updatedAt: '2026-09-02T08:00:00Z', retentionRules: [{ type: 'expire', everySeconds: k === 3 ? 2592000 : 604800, shardGroupDurationSeconds: 86400 }], labels: [] });
  const buckets = Array.from({ length: 120 }, (_, k) => bucket(k + 1));
  const task = (k) => ({ id: hex(200 + k), orgID: hex(1), org: 'acme', name: `downsample-${k}`, description: '', ownerID: hex(9), status: 'active', every: '1h', cron: '', offset: '0s', flux: 'option task = {name: "downsample", every: 1h}', lastRunStatus: 'success', lastRunError: '', latestCompleted: '2026-12-20T10:00:00Z', createdAt: '2026-09-01T08:00:00Z', updatedAt: '2026-09-01T08:00:00Z', labels: [] });
  const tasks = [task(1), task(2)];
  const run = (t, h, status = 'success') => ({ id: `${hex(200 + t)}-${h}`, taskID: hex(200 + t), status, scheduledFor: `2026-12-20T${String(h).padStart(2, '0')}:00:00Z`, requestedAt: null, startedAt: `2026-12-20T${String(h).padStart(2, '0')}:00:01Z`, finishedAt: `2026-12-20T${String(h).padStart(2, '0')}:00:02Z`, log: [{ runID: `${hex(200 + t)}-${h}`, time: '2026-12-20T00:00:01Z', message: 'Started task' }] });
  const runs = { [hex(201)]: [run(1, 8), run(1, 9, 'failed')], [hex(202)]: [run(2, 8)] };
  const dashboards = [{ id: hex(300), orgID: hex(1), name: 'System', description: 'Host metrics', meta: { createdAt: '2026-10-01T08:00:00Z', updatedAt: '2026-10-02T08:00:00Z' }, cells: [{ id: 'c1' }, { id: 'c2' }], labels: [] }];
  const labels = [{ id: hex(400), orgID: hex(1), name: 'prod', properties: { color: '#ff0000' } }];
  const off = (list, req) => { const o = Number(req.query.get('offset') || 0); const l = Number(req.query.get('limit') || 20); return list.slice(o, o + l); };
  const after = (list, req) => { const a = req.query.get('after'); const l = Number(req.query.get('limit') || 100); const i = a ? list.findIndex((r) => r.id === a) + 1 : 0; return list.slice(i, i + l); };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { code: 'unauthorized', message: 'unauthorized access' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    const orgQ = req.query.get('org');
    if (orgQ && orgQ !== 'acme') return { status: 404, json: { code: 'not found', message: `organization name "${orgQ}" not found` } };
    if (req.path === '/api/v2/orgs') return { json: { links: {}, orgs: off(orgs, req) } };
    if (req.path === '/api/v2/buckets') return { json: { links: {}, buckets: off(buckets, req) } };
    if (req.path === '/api/v2/tasks') return { json: { links: {}, tasks: after(tasks, req) } };
    const m = req.path.match(/^\/api\/v2\/tasks\/([0-9a-f]+)\/runs$/);
    if (m) { const t = req.query.get('afterTime'); return { json: { links: {}, runs: after((runs[m[1]] || []).filter((r) => !t || Date.parse(r.scheduledFor) > Date.parse(t)), req) } }; }
    if (req.path === '/api/v2/dashboards') return { json: { links: {}, dashboards: off(dashboards, req) } };
    if (req.path === '/api/v2/labels') return { json: { labels } };
    return { status: 404, json: { code: 'not found', message: 'path not found' } };
  };
  const advance = () => { runs[hex(201)].push(run(1, 10)); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createInfluxdbApi, ORIGIN };
