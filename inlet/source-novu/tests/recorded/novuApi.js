'use strict';
// Recorded Novu API for the tests, written by hand in the shape of Novu's API
// reference (docs.novu.co/api-reference, v1); NOT captured from a real
// account. Every name in it is made up.
//
// "Authorization: ApiKey <secret>" on https://api.novu.co/v1. Pages count up
// from 0. Subscribers and notifications answer { page, hasMore, pageSize, data };
// workflows and topics answer { page, totalCount, pageSize, data }. Errors are
// { statusCode, message }; one 429 on the way.

const ORIGIN = 'https://api.novu.co';
const KEY = 'recorded-novu-secret';
const DAY = 86400000;

const createNovuApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const subscribers = [];
  const addSub = (k) => subscribers.push({ _id: `64sub${String(k).padStart(4, '0')}`, _organizationId: 'org1', _environmentId: 'env1', subscriberId: `user-${k}`, firstName: `First${k}`, lastName: `Last${k}`, email: `user${k}@example.com`, phone: null, avatar: null, locale: 'en', data: { plan: k % 2 ? 'free' : 'pro' }, channels: [], isOnline: k === 1, lastOnlineAt: k === 1 ? iso(T0 + 5 * DAY) : null, deleted: false, createdAt: iso(T0 + k * DAY), updatedAt: iso(T0 + k * DAY), __v: 0 });
  for (let k = 1; k <= 120; k += 1) addSub(k);
  const workflows = [1, 2].map((k) => ({ _id: `64wf${k}`, name: `Workflow ${k}`, description: k === 1 ? 'Welcome mail' : '', active: true, draft: k === 2, critical: false, tags: k === 1 ? ['onboarding'] : [], steps: [{ _id: `st${k}`, active: true, template: { type: 'email' } }], triggers: [{ type: 'event', identifier: `workflow-${k}`, variables: [] }], _notificationGroupId: 'grp1', _environmentId: 'env1', createdAt: iso(T0 + k * DAY), updatedAt: iso(T0 + 2 * k * DAY) }));
  const topics = [{ _id: '64tp1', _environmentId: 'env1', _organizationId: 'org1', key: 'project-1', name: 'Project 1', subscribers: ['user-1', 'user-2'] }];
  const notifications = [1, 2, 3].map((k) => ({ _id: `64nt${k}`, _environmentId: 'env1', _organizationId: 'org1', _subscriberId: `64sub000${k}`, _templateId: '64wf1', transactionId: `tx-${k}`, channels: ['email'], createdAt: iso(T0 + (20 + k) * DAY), subscriber: { _id: `64sub000${k}`, subscriberId: `user-${k}` }, template: { _id: '64wf1', name: 'Workflow 1' }, jobs: [] }));
  const more = (rows, q, per) => {
    const p = Number(q.get('page') || 0);
    return { json: { page: p, hasMore: (p + 1) * per < rows.length, pageSize: per, data: rows.slice(p * per, (p + 1) * per) } };
  };
  const total = (rows, q, per) => {
    const p = Number(q.get('page') || 0);
    return { json: { page: p, totalCount: rows.length, pageSize: per, data: rows.slice(p * per, (p + 1) * per) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `ApiKey ${KEY}`) return { status: 401, json: { statusCode: 401, message: 'API Key not found' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { statusCode: 429, message: 'ThrottlerException: Too Many Requests' } };
    const q = req.query;
    if (req.path === '/v1/subscribers') return more(subscribers, q, Math.min(Number(q.get('limit') || 10), 100));
    if (req.path === '/v1/notifications') return more(notifications, q, 10);
    if (req.path === '/v1/workflows') return total(workflows, q, Math.min(Number(q.get('limit') || 10), 100));
    if (req.path === '/v1/topics') return total(topics, q, Math.min(Number(q.get('pageSize') || 10), 100));
    return { status: 404, json: { statusCode: 404, message: 'Cannot GET' } };
  };
  return { key: KEY, handler, advance: () => addSub(121) };
};

module.exports = { createNovuApi, ORIGIN };
