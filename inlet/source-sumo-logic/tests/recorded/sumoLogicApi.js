'use strict';
// Recorded Sumo Logic API for the tests, written by hand in the shape of Sumo
// Logic's API documentation (api.sumologic.com/docs); NOT captured from a real
// organization. Every name and ID in it is made up.
//
// HTTP basic with an access ID and key. Most lists page with limit and a next
// token; collectors with limit and offset. Errors are
// { id, errors: [{ code, message }] }.

const ORIGIN = 'https://api.eu.sumologic.com';
const ID = 'suABCDEF';
const KEY = 'sumo_key_recorded';

const createSumoLogicApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00.000Z`;
  const audit = (d) => ({ createdAt: t(d), createdBy: '0000000000000001', modifiedAt: t(d + 1), modifiedBy: '0000000000000001' });
  const user = (k) => ({ id: `00000000000${String(k).padStart(5, '0')}`, firstName: `User${k}`, lastName: 'Test', email: `user${k}@example.com`, roleIds: ['R1'], isActive: k % 10 !== 0, isLocked: false, isMfaEnabled: k % 2 === 0, lastLoginTimestamp: t(1 + (k % 25)), ...audit(1) });
  const users = Array.from({ length: 101 }, (_, k) => user(k + 1));
  const roles = [{ id: 'R1', name: 'Analyst', description: 'Reads logs', filterPredicate: '_sourceCategory=prod/*', users: users.slice(0, 3).map((u) => u.id), capabilities: ['viewCollectors'], systemDefined: false, ...audit(2) }];
  const collectors = [{ id: 101, name: 'web-1', description: '', category: 'prod/web', collectorType: 'Installable', collectorVersion: '19.470-3', alive: true, ephemeral: false, hostName: 'web-1', timeZone: 'UTC', osName: 'Linux', lastSeenAlive: 1790000000000, links: [] }];
  const partitions = [{ id: 'P1', name: 'prod_web', routingExpression: '_sourceCategory=prod/web', analyticsTier: 'continuous', retentionPeriod: 30, isCompliant: false, isActive: true, totalBytes: 1048576, dataForwardingId: null, ...audit(3) }];
  const dashboards = [{ id: 'D1', title: 'Web traffic', description: '', folderId: 'F1', theme: 'Dark', domain: 'app', refreshInterval: 0, contentId: 'C1', panels: [] }];
  const page = (list, req) => {
    const lim = Number(req.query.get('limit') || 100); const from = Number(req.query.get('token') || 0);
    return { items: list.slice(from, from + lim), next: from + lim < list.length ? String(from + lim) : null };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${ID}:${KEY}`).toString('base64')}`) return { status: 401, json: { id: 'X1', errors: [{ code: 'unauthorized', message: 'Credential could not be verified.' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { id: 'X2', errors: [{ code: 'rate_limit_exceeded', message: 'Rate limit exceeded' }] } };
    if (req.path === '/api/v1/users') { const p = page(users, req); return { json: { data: p.items, next: p.next } }; }
    if (req.path === '/api/v1/roles') { const p = page(roles, req); return { json: { data: p.items, next: p.next } }; }
    if (req.path === '/api/v1/partitions') { const p = page(partitions, req); return { json: { data: p.items, next: p.next } }; }
    if (req.path === '/api/v2/dashboards') { const p = page(dashboards, req); return { json: { dashboards: p.items, next: p.next } }; }
    if (req.path === '/api/v1/collectors') { const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit') || 1000); return { json: { collectors: collectors.slice(off, off + lim) } }; }
    return { status: 404, json: { id: 'X3', errors: [{ code: 'not_found', message: 'Not found' }] } };
  };
  const advance = () => { users.push(user(102)); collectors.push({ ...collectors[0], id: 102, name: 'web-2', hostName: 'web-2', alive: false }); };
  return { handler, id: ID, key: KEY, advance };
};

module.exports = { createSumoLogicApi, ORIGIN };
