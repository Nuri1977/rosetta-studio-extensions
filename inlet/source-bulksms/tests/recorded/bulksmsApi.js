'use strict';
// Recorded BulkSMS API for the tests, written by hand in the shape of the
// BulkSMS JSON REST API v1 documentation (bulksms.com/developer/json/v1); NOT
// captured from a real account. Every name in it is made up.
//
// Basic auth with an API token's ID and secret on api.bulksms.com/v1.
// /profile is one object and /blocked-numbers a list. /messages answers a
// list, newest first, takes limit (at most 1000) and a filter such as
// "submission.date>X and submission.date<Y". A refused token answers 401
// { type, title, status, detail }.

const ORIGIN = 'https://api.bulksms.com';
const AUTH = `Basic ${Buffer.from('tok-id:tok-secret').toString('base64')}`;
const at = (k) => new Date(Date.UTC(2026, 3, 1) + k * 600000).toISOString().replace('.000Z', '+00:00');

const createBulkSmsApi = () => {
  let calls = 0;
  const msgs = [];
  const add = (k) => msgs.unshift({ id: String(80000 + k), type: k % 10 ? 'SENT' : 'RECEIVED', from: k % 10 ? 'SHOP' : '+27820000001', to: k % 10 ? `+2782000${String(k).padStart(4, '0')}` : 'SHOP', body: `Hello ${k}`, encoding: 'TEXT', protocolId: 0, messageClass: 2, numberOfParts: 1, creditCost: k % 10 ? 0.8 : 0, submission: { id: `sub-${k}`, date: at(k) }, status: { id: `st-${k}`, type: 'DELIVERED', subtype: null }, relatedSentMessageId: null, userSuppliedId: null });
  for (let k = 0; k < 2300; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { type: 'https://developer.bulksms.com/json/v1/errors#authentication-failed', title: 'Authentication Failed', status: 401, detail: 'You do not have valid credentials for this resource' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { title: 'Too Many Requests', status: 429, detail: 'Slow down' } };
    const p = req.path.replace('/v1', '');
    if (p === '/profile') return { json: { id: 'acc-1', username: 'shop_za', firstName: 'Thandi', lastName: 'M', company: { name: 'Shop (Pty) Ltd', taxReference: null }, quota: { size: 100000, remaining: 98000 }, credits: { balance: 1520.4, isTransferAllowed: false } } };
    if (p === '/blocked-numbers') return { json: [{ id: 'b1', phoneNumber: '+27820009999' }] };
    if (p === '/messages') {
      const lim = Math.min(Number(req.query.get('limit') || 100), 1000);
      let rows = msgs;
      for (const part of (req.query.get('filter') || '').split(' and ').filter(Boolean)) {
        const m = part.match(/^submission\.date([<>])(.+)$/);
        if (!m || Number.isNaN(Date.parse(m[2]))) return { status: 400, json: { title: 'Bad Request', status: 400, detail: `Bad filter ${part}` } };
        rows = rows.filter((r) => (m[1] === '>' ? Date.parse(r.submission.date) > Date.parse(m[2]) : Date.parse(r.submission.date) < Date.parse(m[2])));
      }
      return { json: rows.slice(0, lim) };
    }
    return { status: 404, json: { title: 'Not Found', status: 404, detail: 'Not found' } };
  };
  return { handler, advance: () => { for (let k = 2300; k < 2315; k += 1) add(k); } };
};

module.exports = { createBulkSmsApi, ORIGIN };
