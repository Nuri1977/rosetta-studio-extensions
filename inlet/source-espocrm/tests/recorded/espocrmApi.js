'use strict';
// Recorded EspoCRM REST API for the tests, written by hand in the shape of
// EspoCRM's API documentation (docs.espocrm.com/development/api); NOT
// captured from a real instance. Every name and address in it is made up.
//
// X-Api-Key header. Lists are { total, list } and take maxSize (200 at most),
// offset, orderBy and order. Times are "YYYY-MM-DD HH:MM:SS" in UTC. A refused
// key gets 401 with an empty body. One 429.

const ORIGIN = 'https://crm.example.com';
const KEY = 'espo-recorded-key';
const HOUR = 3600 * 1000;

const createEspocrmApi = () => {
  let calls = 0;
  const T0 = Date.now() - 50 * 24 * HOUR;
  const t = (ms) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
  const common = (k) => ({ deleted: false, assignedUserId: 'u1', assignedUserName: 'Admin', createdById: 'u1', createdAt: t(T0 + k * 60000), modifiedAt: t(T0 + k * 60000 + HOUR) });
  const account = (k) => ({ id: `acc${String(k).padStart(4, '0')}`, name: `Account ${k}`, type: k % 2 ? 'Customer' : 'Partner', industry: 'Software', website: `https://a${k}.example.com`, emailAddress: `info@a${k}.example.com`, phoneNumber: '', sicCode: null, billingAddressStreet: '', billingAddressCity: 'Springfield', billingAddressState: '', billingAddressCountry: 'US', billingAddressPostalCode: '', description: null, ...common(k) });
  const data = {
    Account: Array.from({ length: 250 }, (_, k) => account(k)),
    Contact: [1, 2].map((k) => ({ id: `con${k}`, name: `Pat ${k}`, salutationName: 'Mr.', firstName: 'Pat', lastName: `${k}`, title: 'CTO', emailAddress: `pat${k}@example.com`, phoneNumber: '', doNotCall: k === 2, accountId: 'acc0001', accountName: 'Account 1', addressCity: '', addressCountry: 'US', description: null, ...common(k) })),
    Lead: [{ id: 'lead1', name: 'Sam Lead', firstName: 'Sam', lastName: 'Lead', status: 'New', source: 'Web Site', industry: 'Retail', accountName: 'Shop', emailAddress: 'sam@example.com', phoneNumber: '', opportunityAmount: 5000, opportunityAmountCurrency: 'USD', description: null, ...common(1) }],
    Opportunity: [{ id: 'opp1', name: 'Big deal', stage: 'Negotiation', probability: 80, amount: 12000.5, amountCurrency: 'EUR', closeDate: '2027-02-01', leadSource: 'Partner', accountId: 'acc0001', accountName: 'Account 1', description: null, ...common(1) }],
    Case: [{ id: 'case1', name: 'Cannot log in', number: 1, status: 'New', priority: 'High', type: 'Incident', accountId: 'acc0001', accountName: 'Account 1', contactId: 'con1', contactName: 'Pat 1', description: null, ...common(1) }],
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, headers: { 'x-status-reason': '' }, text: '' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: {} };
    if (req.path === '/api/v1/App/user') return { json: { user: { id: 'u2', userName: 'api-reader', name: 'API reader', type: 'api' }, acl: {}, preferences: {} } };
    const m = req.path.match(/^\/api\/v1\/(\w+)$/);
    if (m && data[m[1]]) {
      const max = Number(req.query.get('maxSize') || 20);
      const off = Number(req.query.get('offset') || 0);
      return { json: { total: data[m[1]].length, list: data[m[1]].slice(off, off + max) } };
    }
    return { status: 404, json: {} };
  };
  return { handler, key: KEY, advance: () => data.Case.push({ ...data.Case[0], id: 'case2', name: 'Invoice question', number: 2, priority: 'Low', ...common(9) }) };
};

module.exports = { createEspocrmApi, ORIGIN };
