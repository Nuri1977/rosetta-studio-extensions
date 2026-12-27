'use strict';
// Recorded Mercury API (v1) for the tests, written by hand in the shape of the
// Mercury API reference (docs.mercury.com); NOT captured from Mercury. Every
// name and amount in it is made up.
//
// Bearer token. Transactions page with ?limit and ?offset and filter with
// ?start (a day, on createdAt); amounts are dollars (negative for money out).
// Errors are { errors: { message } }; one 429.

const ORIGIN = 'https://api.mercury.com';
const TOKEN = 'secret-token:mercury_sandbox_recorded';
const DAY = 24 * 3600 * 1000;

const createMercuryApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / DAY) * DAY - 200 * DAY + DAY / 2; // noon UTC, one transaction a day up to yesterday
  const iso = (t) => new Date(t).toISOString();
  const accounts = [
    { id: 'acc-1', accountNumber: 'not-read', routingNumber: 'not-read', name: 'Mercury Checking ••1234', nickname: 'Ops', legalBusinessName: 'Acme Inc.', status: 'active', type: 'mercury', kind: 'checking', availableBalance: 10500.25, currentBalance: 10750.25, createdAt: iso(T0 - 300 * DAY) },
    { id: 'acc-2', accountNumber: 'not-read', routingNumber: 'not-read', name: 'Mercury Savings ••9876', nickname: null, legalBusinessName: 'Acme Inc.', status: 'active', type: 'mercury', kind: 'savings', availableBalance: 50000, currentBalance: 50000, createdAt: iso(T0 - 300 * DAY) },
  ];
  const tx = (acc, k) => ({ id: `${acc}-tx${k}`, amount: k % 3 ? -12.5 * k : 1000, bankDescription: `CARD ${k}`, counterpartyId: `cp${k % 5}`, counterpartyName: `Vendor ${k % 5}`, counterpartyNickname: null, createdAt: iso(T0 + k * DAY), postedAt: iso(T0 + k * DAY + 3600000), estimatedDeliveryDate: iso(T0 + k * DAY), failedAt: null, kind: k % 3 ? 'debitCardTransaction' : 'externalTransfer', note: null, externalMemo: null, reasonForFailure: null, status: 'sent', feeId: null, dashboardLink: `https://app.mercury.com/transactions/${acc}-tx${k}`, categoryData: k % 3 ? { id: 'c1', name: 'Software' } : null, details: { address: null } });
  const txs = { 'acc-1': Array.from({ length: 199 }, (_, k) => tx('acc-1', k + 1)), 'acc-2': [tx('acc-2', 1)] };
  const cards = { 'acc-1': [{ cardId: 'card-1', lastFourDigits: '4242', nameOnCard: 'Jane Doe', network: 'mastercard', status: 'active', createdAt: iso(T0), physicalCardStatus: 'active' }], 'acc-2': [] };
  const recipients = [{ id: 'rcp-1', name: 'Landlord LLC', nickname: null, status: 'active', emails: ['rent@example.com'], dateLastPaid: iso(T0 + 30 * DAY), defaultPaymentMethod: 'ach', electronicRoutingInfo: { accountNumber: 'not-read' } }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: { errorCode: 'unauthorized', message: 'Invalid API token' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: { message: 'Rate limit exceeded' } } };
    const p = req.path.replace('/api/v1', '');
    if (p === '/accounts') return { json: { accounts } };
    if (p === '/recipients') return { json: { recipients } };
    let m = /^\/account\/([^/]+)\/transactions$/.exec(p);
    if (m) {
      const start = Date.parse(req.query.get('start') || iso(Date.now() - 30 * DAY));
      const all = txs[m[1]].filter((t) => Date.parse(t.createdAt) >= start).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const lim = Number(req.query.get('limit') || 500); const off = Number(req.query.get('offset') || 0);
      return { json: { total: all.length, transactions: all.slice(off, off + lim) } };
    }
    m = /^\/account\/([^/]+)\/cards$/.exec(p);
    if (m) return { json: { cards: cards[m[1]] } };
    return { status: 404, json: { errors: { message: 'Not found' } } };
  };
  const advance = () => {
    const last = txs['acc-1'].at(-1);
    txs['acc-1'].push({ ...tx('acc-1', 9001), createdAt: iso(Date.now() - 60000), status: 'pending', postedAt: null });
    txs['acc-1'][txs['acc-1'].length - 2] = { ...last, status: 'failed', failedAt: iso(Date.now() - 1000), reasonForFailure: 'Declined' };
  };
  return { handler, token: TOKEN, advance, count: () => txs['acc-1'].length };
};

module.exports = { createMercuryApi, ORIGIN };
