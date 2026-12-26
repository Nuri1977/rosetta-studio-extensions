'use strict';
// Recorded Humanitix public API (v1) for the tests, written by hand in the
// shape of Humanitix's API reference (developer.humanitix.com); NOT captured
// from a real account. Every name in it is made up.
//
// x-api-key header on https://api.humanitix.com/v1. Lists answer { total,
// page, pageSize, <list>: [...] } and take page and pageSize (at most 100);
// orders and tickets take since. Errors are { statusCode, error, message };
// one 429 on the way.

const ORIGIN = 'https://api.humanitix.com';
const KEY = 'hx_live_abc123';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString();

const createHumanitixApi = () => {
  let calls = 0;
  const T0 = Date.now() - 25 * DAY;
  const events = ['e1', 'e2'].map((id, k) => ({ _id: id, organiserId: 'org1', userId: 'u1', name: `Meetup ${k + 1}`, slug: `meetup-${k + 1}`, url: `https://events.humanitix.com/meetup-${k + 1}`, category: 'community', classification: { type: 'meetup' }, currency: 'AUD', public: true, published: true, suspendSales: false, markedAsSoldOut: false, totalCapacity: 200, timezone: 'Australia/Sydney', startDate: iso(T0 + 30 * DAY), endDate: iso(T0 + 30 * DAY + 7200000), tagIds: ['t1'], ticketTypes: [{ _id: 'tt1', name: 'General', price: 20 }], dates: [{ _id: `${id}-d1` }], eventLocation: { type: 'address', venueName: 'Hall' }, isArchived: false, publishedAt: iso(T0), createdAt: iso(T0), updatedAt: iso(T0) }));
  const orders = [];
  const tickets = [];
  const addOrder = (eventId, t) => {
    const id = `o${orders.length + 1}`;
    orders.push({ _id: id, eventId, eventDateId: `${eventId}-d1`, orderName: `ORD${orders.length + 1}`, status: 'complete', financialStatus: 'paid', currency: 'AUD', firstName: 'Sam', lastName: 'Lee', email: 'sam@example.com', organisation: '', paymentType: 'card', paymentGateway: 'stripe', salesChannel: 'online', manualOrder: false, totals: { total: 20, net: 18 }, discounts: null, completedAt: iso(t), createdAt: iso(t), updatedAt: iso(t) });
    tickets.push({ _id: `tk${tickets.length + 1}`, eventId, orderId: id, orderName: `ORD${orders.length}`, eventDateId: `${eventId}-d1`, number: tickets.length + 1, status: 'complete', firstName: 'Sam', lastName: 'Lee', organisation: '', ticketTypeId: 'tt1', ticketTypeName: 'General', currency: 'AUD', price: 20, discount: 0, netPrice: 20, fee: 1.5, total: 21.5, checkIn: { checkedIn: false }, cancelledAt: null, createdAt: iso(t), updatedAt: iso(t) });
  };
  for (let k = 0; k < 110; k += 1) addOrder('e1', T0 + k * 3600000);
  addOrder('e2', T0);
  const tags = [{ _id: 't1', name: 'Community', userId: 'u1', createdAt: iso(T0), updatedAt: iso(T0) }];
  const page = (key, l, req) => {
    const p = Number(req.query.get('page'));
    const size = Math.min(Number(req.query.get('pageSize') || 100), 100);
    if (!p) return { status: 400, json: { statusCode: 400, error: 'Bad Request', message: 'page is required' } };
    return { json: { total: l.length, page: p, pageSize: size, [key]: l.slice((p - 1) * size, p * size) } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { statusCode: 401, error: 'Unauthorized', message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { statusCode: 429, error: 'Too Many Requests', message: 'Rate limit exceeded' } };
    if (req.path === '/v1/events') return page('events', events, req);
    if (req.path === '/v1/tags') return page('tags', tags, req);
    const m = /^\/v1\/events\/([^/]+)\/(orders|tickets)$/.exec(req.path);
    if (m) {
      const since = req.query.get('since');
      const l = (m[2] === 'orders' ? orders : tickets).filter((r) => r.eventId === m[1] && (!since || r.updatedAt >= since));
      return page(m[2], l, req);
    }
    return { status: 404, json: { statusCode: 404, error: 'Not Found', message: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => addOrder('e2', Date.now() - 1000) };
};

module.exports = { createHumanitixApi, ORIGIN };
