'use strict';
// Recorded Textmagic REST API v2 for the tests, written by hand in the shape of
// Textmagic's API documentation (docs.textmagic.com); NOT captured from a real
// account. Every name and number in it is made up.
//
// X-TM-Username and X-TM-Key headers. Lists are { page, limit, pageCount,
// resources } and take page and limit (100 at most). Times look like
// 2015-01-21T12:14:16+0000. Errors are { code, message }; one 429.

const ORIGIN = 'https://rest.textmagic.com';
const USER = 'recorded';
const KEY = 'tm-recorded-key';
const HOUR = 3600 * 1000;

const createTextmagicApi = () => {
  let calls = 0;
  const T0 = Date.now() - 10 * 24 * HOUR;
  const tm = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, '+0000');
  const message = (k) => ({ id: 9000 + k, receiver: `1555000${String(k).padStart(4, '0')}`, messageTime: tm(T0 + k * 60000), status: k % 10 === 0 ? 'f' : 'd', text: `Your code is ${k}`, charset: 'ISO-8859-1', firstName: 'Pat', lastName: `${k}`, country: 'US', sender: 'Example', price: 0.04, partsCount: 1 });
  const messages = Array.from({ length: 130 }, (_, k) => message(k));
  const replies = [{ id: 1, sender: '15550000001', messageTime: tm(T0 + HOUR), text: 'STOP', receiver: '15559990000' }];
  const sessions = [{ id: 70, startTime: tm(T0), text: 'Your code is {code}', source: 'A', referenceId: 'ref-1', price: 5.2, numbersCount: 130, destination: 't' }];
  const contacts = [1, 2].map((k) => ({ id: 30 + k, favorited: false, blocked: k === 2, firstName: 'Pat', lastName: `${k}`, companyName: 'Example', phone: `1555000000${k}`, email: `pat${k}@example.com`, country: { id: 'US', name: 'United States' }, customFields: [], user: { id: 1 }, lists: [{ id: 5, name: 'Customers' }], phoneType: '1', avatar: null }));
  const lists = [{ id: 5, name: 'Customers', description: '', favorited: true, membersCount: 2, user: { id: 1 }, service: false, shared: false }];
  const wrap = (all, q) => { const limit = Number(q.get('limit') || 10); const page = Number(q.get('page') || 1); return { page, limit, pageCount: Math.max(1, Math.ceil(all.length / limit)), resources: all.slice((page - 1) * limit, page * limit) }; };
  const handler = (req) => {
    if (req.headers['x-tm-username'] !== USER || req.headers['x-tm-key'] !== KEY) return { status: 401, json: { code: 401, message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 429, message: 'Too many requests' } };
    if (req.path === '/api/v2/user') return { json: { id: 1, username: USER, firstName: 'Pat', lastName: 'Owner', balance: 20.5, currency: { id: 'USD' } } };
    const lists2 = { messages, replies, sessions, contacts, lists };
    const m = req.path.match(/^\/api\/v2\/(\w+)$/);
    if (m && lists2[m[1]]) return { json: wrap(lists2[m[1]], req.query) };
    return { status: 404, json: { code: 404, message: 'Not found' } };
  };
  return { handler, user: USER, key: KEY, advance: () => replies.push({ id: 2, sender: '15550000002', messageTime: tm(T0 + 2 * HOUR), text: 'Thanks', receiver: '15559990000' }) };
};

module.exports = { createTextmagicApi, ORIGIN };
