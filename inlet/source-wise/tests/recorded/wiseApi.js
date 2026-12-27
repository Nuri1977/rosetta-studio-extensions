'use strict';
// Recorded Wise Platform API for the tests, written by hand in the shape of the
// Wise API reference (docs.wise.com); NOT captured from Wise. Every name and
// amount in it is made up.
//
// Bearer token. Transfers page with ?limit and ?offset and filter with
// ?createdDateStart; created is "YYYY-MM-DD HH:MM:SS" (UTC). Recipients page
// with ?seekPosition and answer seekPositionForNext. Errors are
// { errors: [{ code, message }] } or { error, error_description }; one 429.

const ORIGIN = 'https://api.sandbox.transferwise.tech';
const TOKEN = 'wise-recorded-token';
const DAY = 24 * 3600 * 1000;

const createWiseApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / DAY) * DAY - 150 * DAY + DAY / 2; // noon UTC
  const iso = (t) => new Date(t).toISOString();
  const wiseTime = (t) => iso(t).slice(0, 19).replace('T', ' ');
  const profiles = [{ id: 101, publicId: 'p-101', userId: 9, type: 'PERSONAL', email: 'jane@example.com', createdAt: iso(T0 - 400 * DAY), updatedAt: iso(T0), currentState: 'VISIBLE', fullName: 'Jane Doe' }, { id: 202, publicId: 'p-202', userId: 9, type: 'BUSINESS', createdAt: iso(T0 - 300 * DAY), updatedAt: iso(T0), currentState: 'VISIBLE', fullName: 'Acme Ltd' }];
  const money = (v, c) => ({ value: v, currency: c });
  const balances = { 101: [{ id: 1, currency: 'EUR', type: 'STANDARD', name: null, icon: null, investmentState: 'NOT_INVESTED', amount: money(120.5, 'EUR'), reservedAmount: money(0, 'EUR'), cashAmount: money(120.5, 'EUR'), totalWorth: money(120.5, 'EUR'), creationTime: iso(T0), modificationTime: iso(T0 + DAY), visible: true }], 202: [{ id: 2, currency: 'USD', type: 'STANDARD', amount: money(5000, 'USD'), reservedAmount: money(10, 'USD'), cashAmount: money(4990, 'USD'), totalWorth: money(5000, 'USD'), creationTime: iso(T0), modificationTime: iso(T0), visible: true }, { id: 3, currency: 'USD', type: 'SAVINGS', name: 'Taxes', amount: money(800, 'USD'), reservedAmount: money(0, 'USD'), cashAmount: money(800, 'USD'), totalWorth: money(800, 'USD'), creationTime: iso(T0), modificationTime: iso(T0), visible: true }] };
  const transfer = (p, k) => ({ id: p * 10000 + k, user: 9, targetAccount: 500 + (k % 3), sourceAccount: null, quote: null, quoteUuid: `q-${k}`, status: 'outgoing_payment_sent', reference: `Invoice ${k}`, rate: 1.0842, created: wiseTime(T0 + k * DAY), business: p === 202 ? 202 : null, details: { reference: `Invoice ${k}` }, hasActiveIssues: false, sourceCurrency: 'EUR', sourceValue: 100 + k, targetCurrency: 'USD', targetValue: Math.round((100 + k) * 108.42) / 100, customerTransactionId: `ctx-${k}` });
  const transfers = { 101: Array.from({ length: 149 }, (_, k) => transfer(101, k + 1)), 202: [transfer(202, 1)] };
  const recipient = (p, k) => ({ id: p * 100 + k, creatorId: 9, profileId: p, name: { fullName: `Recipient ${k}`, givenName: null, familyName: null }, currency: 'USD', country: 'US', type: 'Aba', legalEntityType: 'PERSON', active: true, details: { accountNumber: 'not-read' }, accountSummary: 'not-read', longAccountSummary: 'not-read', ownedByCustomer: false });
  const recipients = { 101: Array.from({ length: 130 }, (_, k) => recipient(101, k + 1)), 202: [] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'invalid_token', error_description: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: 'rate.limit', message: 'Too many requests' }] } };
    if (req.path === '/v2/profiles') return { json: profiles };
    let m = /^\/v4\/profiles\/(\d+)\/balances$/.exec(req.path);
    if (m) { const types = (req.query.get('types') || '').split(','); return { json: balances[m[1]].filter((b) => types.includes(b.type)) }; }
    if (req.path === '/v1/transfers') {
      const from = Date.parse(req.query.get('createdDateStart') || 0);
      const all = transfers[req.query.get('profile')].filter((t) => Date.parse(`${t.created.replace(' ', 'T')}Z`) >= from).sort((a, b) => b.created.localeCompare(a.created));
      const lim = Number(req.query.get('limit') || 20); const off = Number(req.query.get('offset') || 0);
      return { json: all.slice(off, off + lim) };
    }
    if (req.path === '/v2/accounts') {
      const all = recipients[req.query.get('profileId')]; const size = Number(req.query.get('size') || 20); const seek = Number(req.query.get('seekPosition') || 0);
      const content = all.filter((r) => r.id > seek).slice(0, size);
      const more = content.length === size && all.some((r) => r.id > content.at(-1).id);
      return { json: { content, sort: { empty: true, sorted: false, unsorted: true }, size: content.length, seekPositionForNext: more ? content.at(-1).id : null } };
    }
    return { status: 404, json: { errors: [{ code: 'not.found', message: 'Not found' }] } };
  };
  const advance = () => {
    transfers[101].push({ ...transfer(101, 999), created: wiseTime(Date.now() - 60000), status: 'processing' });
    transfers[101][147] = { ...transfers[101][147], status: 'bounced_back' };
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createWiseApi, ORIGIN };
