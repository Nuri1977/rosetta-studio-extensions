'use strict';
// Recorded OpenStatus API (v1) for the tests, written by hand in the shape of
// OpenStatus's API reference (docs.openstatus.dev/api-reference); NOT captured
// from a real workspace. Every monitor, page and address in it is made up.
//
// x-openstatus-key header. Each list comes whole as a JSON array.

const ORIGIN = 'https://api.openstatus.dev';
const KEY = 'os-recorded';

const createOpenstatusApi = () => {
  let calls = 0;
  const mon = (id, name) => ({ id, periodicity: '5m', url: `https://${name}.example.com/health`, regions: ['ams', 'iad'], name, description: '', method: 'GET', body: '', headers: [{ key: 'Authorization', value: 'Bearer secret' }], assertions: [{ type: 'status', compare: 'eq', target: 200 }], active: true, public: id === 1, degradedAfter: 3000, timeout: 45000, jobType: 'http', retry: 3, openTelemetry: null });
  const monitors = [mon(1, 'api'), mon(2, 'web')];
  const incidents = [{ id: 31, startedAt: '2026-12-20T09:00:00.000Z', monitorId: 2, acknowledgedAt: '2026-12-20T09:05:00.000Z', acknowledgedBy: 4, resolvedAt: null, resolvedBy: null }];
  const pages = [{ id: 5, title: 'Example status', description: 'Our services', slug: 'example', customDomain: '', icon: '', passwordProtected: false, accessType: 'public', monitors: [1, 2] }];
  const reports = [{ id: 8, title: 'Slow web', status: 'investigating', statusReportUpdateIds: [81], monitorIds: [2], pageIds: [5] }];
  const notifications = [{ id: 3, name: 'Ops mail', provider: 'email', payload: { email: 'ops@example.com' }, monitors: [1, 2] }];
  const handler = (req) => {
    if (req.headers['x-openstatus-key'] !== KEY) return { status: 401, json: { code: 'UNAUTHORIZED', message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'TOO_MANY_REQUESTS', message: 'slow down' } };
    if (req.path === '/v1/whoami') return { json: { id: 1, name: 'Example team', slug: 'example-team', plan: 'team' } };
    if (req.path === '/v1/monitor') return { json: monitors };
    if (req.path === '/v1/incident') return { json: incidents };
    if (req.path === '/v1/page') return { json: pages };
    if (req.path === '/v1/status_report') return { json: reports };
    if (req.path === '/v1/notification') return { json: notifications };
    return { status: 404, json: { code: 'NOT_FOUND', message: 'Not Found' } };
  };
  const advance = () => {
    monitors.push(mon(3, 'docs'));
    incidents[0].resolvedAt = '2026-12-20T10:00:00.000Z';
    incidents.push({ id: 32, startedAt: '2026-12-21T09:00:00.000Z', monitorId: 3, acknowledgedAt: null, acknowledgedBy: null, resolvedAt: null, resolvedBy: null });
  };
  return { handler, key: KEY, advance };
};

module.exports = { createOpenstatusApi, ORIGIN };
