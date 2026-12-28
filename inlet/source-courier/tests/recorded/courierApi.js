'use strict';
// Recorded Courier API for the tests, written by hand in the shape of
// Courier's API reference (www.courier.com/docs/reference); NOT captured from
// a real account. Every name in it is made up.
//
// Bearer auth token on https://api.courier.com. Lists answer
// { paging: { cursor, more }, results | items } and take cursor. Message
// times are milliseconds. Errors are { message, type }; one 429 on the way.

const ORIGIN = 'https://api.courier.com';
const KEY = 'pk_prod_recordedcourierkey';
const DAY = 86400000;

const createCourierApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const messages = [];
  const addMsg = (k) => messages.push({ id: `1-6msg${k}`, status: k % 4 === 0 ? 'UNDELIVERABLE' : k % 2 ? 'DELIVERED' : 'OPENED', enqueued: T0 + k * DAY, sent: T0 + k * DAY + 1000, delivered: k % 4 ? T0 + k * DAY + 2000 : undefined, opened: k % 2 === 0 && k % 4 ? T0 + k * DAY + 9000 : undefined, recipient: `user-${k}`, event: 'order-shipped', notification: 'NOTIF1', error: k % 4 === 0 ? 'Mailbox not found' : null, reason: k % 4 === 0 ? 'BOUNCED' : null, providers: [{ channel: { key: 'email' }, provider: 'sendgrid', status: 'SENT' }], tags: [] });
  for (let k = 1; k <= 30; k += 1) addMsg(k);
  const notifications = [{ id: 'NOTIF1', title: 'Order shipped', tags: { data: [{ id: 't1', name: 'orders' }] }, note: '', created_at: T0, updated_at: T0 + DAY }];
  const lists = [{ id: 'eng.backend', name: 'Backend team', created: iso(T0), updated: iso(T0 + DAY) }, { id: 'eng.frontend', name: 'Frontend team', created: iso(T0), updated: null }];
  const brands = [{ id: 'brand1', name: 'Acme', published: T0 + 2 * DAY, version: 'v2', created: T0, updated: T0 + 2 * DAY, settings: {} }];
  const audiences = [{ id: 'pros', name: 'Pro users', description: 'Plan is pro', filter: { operator: 'EQ', path: 'plan', value: 'pro' }, created_at: iso(T0), updated_at: iso(T0) }];
  const page = (key, rows, q, per) => {
    const start = Number(q.get('cursor') || 0);
    const more = start + per < rows.length;
    return { json: { paging: { cursor: more ? String(start + per) : null, more }, [key]: rows.slice(start, start + per) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthorized', type: 'authentication_error' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Requests', type: 'rate_limit_error' } };
    const q = req.query;
    if (req.path === '/messages') return page('results', messages, q, 10);
    if (req.path === '/notifications') return page('results', notifications, q, 10);
    if (req.path === '/lists') return page('items', lists, q, 10);
    if (req.path === '/brands') return page('results', brands, q, 10);
    if (req.path === '/audiences') return page('items', audiences, q, 10);
    return { status: 404, json: { message: 'Not Found', type: 'invalid_request_error' } };
  };
  return { key: KEY, handler, advance: () => addMsg(31) };
};

module.exports = { createCourierApi, ORIGIN };
