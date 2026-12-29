'use strict';
// Recorded MessageBird answers for the tests, written by hand in the shape of
// MessageBird's REST API documentation (developers.messagebird.com, SMS and
// Contacts APIs); NOT captured from a real account. Every name and number in
// it is made up.
//
// "Authorization: AccessKey <key>". Lists are { offset, limit, count,
// totalCount, links: { first, previous, next, last }, items } with
// limit/offset. Errors are { errors: [{ code, description, parameter }] };
// one 429 on the way.

const ORIGIN = 'https://rest.messagebird.com';
const KEY = 'live_RecordedAccessKey0000';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');

const createMessagebirdApi = () => {
  let calls = 0;
  const messages = [];
  for (let k = 1; k <= 650; k += 1) messages.push({ id: `m${String(k).padStart(31, '0')}`, href: `${ORIGIN}/messages/m${k}`, direction: k % 4 ? 'mt' : 'mo', type: 'sms', originator: 'ShopCo', body: `Your code is ${1000 + k}`, reference: null, validity: null, gateway: 10, typeDetails: {}, datacoding: 'plain', mclass: 1, scheduledDatetime: null, createdDatetime: iso(T0 - k * H), recipients: { totalCount: 1, totalSentCount: 1, totalDeliveredCount: k % 9 ? 1 : 0, totalDeliveryFailedCount: k % 9 ? 0 : 1, items: [{ recipient: 31612345000 + k, status: k % 9 ? 'delivered' : 'delivery_failed', statusDatetime: iso(T0 - k * H + 60000) }] } });
  const contacts = [];
  for (let k = 1; k <= 230; k += 1) contacts.push({ id: `c${k}`, href: `${ORIGIN}/contacts/c${k}`, msisdn: 31612345000 + k, firstName: `Pat ${k}`, lastName: null, customDetails: { custom1: null, custom2: null, custom3: null, custom4: null }, groups: { totalCount: k % 2, href: `${ORIGIN}/contacts/c${k}/groups` }, messages: { totalCount: 3, href: `${ORIGIN}/contacts/c${k}/messages` }, createdDatetime: iso(T0 - k * 24 * H), updatedDatetime: iso(T0 - k * H) });
  const groups = [{ id: 'g1', href: `${ORIGIN}/groups/g1`, name: 'Customers', contacts: { totalCount: 115, href: `${ORIGIN}/groups/g1/contacts` }, createdDatetime: iso(T0 - 900 * H), updatedDatetime: iso(T0 - 9 * H) }, { id: 'g2', href: `${ORIGIN}/groups/g2`, name: 'Staff', contacts: { totalCount: 4, href: `${ORIGIN}/groups/g2/contacts` }, createdDatetime: iso(T0 - 800 * H), updatedDatetime: null }];
  const list = (rows, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 20), 200);
    const offset = Number(req.query.get('offset') || 0);
    const items = rows.slice(offset, offset + limit);
    const link = (o) => `${ORIGIN}${req.path}?limit=${limit}&offset=${o}`;
    return { json: { offset, limit, count: items.length, totalCount: rows.length, links: { first: link(0), previous: offset ? link(Math.max(0, offset - limit)) : null, next: offset + limit < rows.length ? link(offset + limit) : null, last: link(Math.floor((rows.length - 1) / limit) * limit) }, items } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `AccessKey ${KEY}`) return { status: 401, json: { errors: [{ code: 2, description: 'Request not allowed (incorrect access_key)', parameter: 'access_key' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: 25, description: 'Too many requests', parameter: null }] } };
    if (req.path === '/balance') return { json: { payment: 'prepaid', type: 'euros', amount: 47.25 } };
    if (req.path === '/messages') return list(messages, req);
    if (req.path === '/contacts') return list(contacts, req);
    if (req.path === '/groups') return list(groups, req);
    return { status: 404, json: { errors: [{ code: 20, description: 'resource not found', parameter: null }] } };
  };
  const advance = () => {
    messages.unshift({ ...messages[0], id: 'm-new', createdDatetime: iso(T0 + H) });
    contacts[0].firstName = 'Patricia';
  };
  return { key: KEY, handler, advance };
};

module.exports = { createMessagebirdApi, ORIGIN };
