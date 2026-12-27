'use strict';
// Recorded Infobip API for the tests, written by hand in the shape of the
// Infobip API documentation (infobip.com/docs/api); NOT captured from a real
// account. Every name in it is made up.
//
// "Authorization: App <key>" on the account's base URL. /account/1/balance is
// one object; /numbers/1/numbers takes limit and page (from 0) and answers
// { numbers, numberCount }; /sms/1/logs and /email/1/logs take sentSince and
// limit (at most 1000) and answer { results } for the last 48 hours. A refused
// key answers 401 { requestError: { serviceException: { messageId, text } } }.

const ORIGIN = 'https://abc12.api.infobip.com';
const KEY = 'ib-recorded-key';
const base = Date.now() - 40 * 3600000;
const at = (m) => new Date(base + m * 60000).toISOString().replace('Z', '+0000');

const createInfobipApi = () => {
  let calls = 0;
  const sms = []; const mail = [];
  const log = (k, email) => ({ bulkId: `bulk-${Math.floor(k / 50)}`, messageId: `${email ? 'e' : 's'}${k}`, to: email ? `user${k}@example.com` : `38970000${String(k).padStart(3, '0')}`, from: email ? 'news@shop.example' : 'SHOP', text: email ? undefined : `Code ${k}`, sentAt: at(k * 2), doneAt: at(k * 2 + 1), smsCount: email ? undefined : 1, mccMnc: email ? null : '29401', price: { pricePerMessage: email ? 0.0005 : 0.04, currency: 'EUR' }, status: { groupId: 3, groupName: 'DELIVERED', id: 5, name: 'DELIVERED_TO_HANDSET', description: 'Message delivered to handset' }, error: { groupId: 0, groupName: 'OK', id: 0, name: 'NO_ERROR', description: 'No Error', permanent: false } });
  for (let k = 0; k < 600; k += 1) sms.push(log(k, false));
  for (let k = 0; k < 30; k += 1) mail.push(log(k, true));
  const logs = (all, req) => {
    const since = req.query.get('sentSince'); const lim = Math.min(Number(req.query.get('limit') || 50), 1000);
    if (!since || Number.isNaN(Date.parse(since))) return { status: 400, json: { requestError: { serviceException: { messageId: 'BAD_REQUEST', text: 'Bad sentSince' } } } };
    return { json: { results: all.filter((r) => Date.parse(r.sentAt) >= Date.parse(since)).slice(-lim).reverse() } };
  };
  const numbers = Array.from({ length: 3 }, (_, k) => ({ numberKey: `nk${k}`, number: `4479000000${k}`, country: 'GB', type: k ? 'VIRTUAL_LONG_NUMBER' : 'SHORT_CODE', capabilities: ['SMS'], shared: false, price: { pricePerMonth: 3, currency: 'EUR' }, network: 'Vodafone', keywords: [] }));
  const handler = (req) => {
    if (req.headers.authorization !== `App ${KEY}`) return { status: 401, json: { requestError: { serviceException: { messageId: 'UNAUTHORIZED', text: 'Invalid login details' } } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { requestError: { serviceException: { messageId: 'TOO_MANY_REQUESTS', text: 'Too many requests' } } } };
    if (req.path === '/account/1/balance') return { json: { balance: 47.5, currency: 'EUR' } };
    if (req.path === '/numbers/1/numbers') { const p = Number(req.query.get('page') || 0); const l = Number(req.query.get('limit') || 50); return { json: { numbers: numbers.slice(p * l, (p + 1) * l), numberCount: numbers.length } }; }
    if (req.path === '/sms/1/logs') return logs(sms, req);
    if (req.path === '/email/1/logs') return logs(mail, req);
    return { status: 404, json: { requestError: { serviceException: { messageId: 'NOT_FOUND', text: 'Not found' } } } };
  };
  return { key: KEY, handler, advance: () => { for (let k = 600; k < 610; k += 1) sms.push(log(k, false)); } };
};

module.exports = { createInfobipApi, ORIGIN };
