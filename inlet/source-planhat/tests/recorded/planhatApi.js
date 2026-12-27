'use strict';
// Recorded Planhat API for the tests, written by hand in the shape of Planhat's
// API documentation (planhat.com/developers); NOT captured from a real account.
// Every name in it is made up.
//
// Bearer token on https://api.planhat.com. Lists answer a plain list and take
// limit, offset and sort. One 429 on the way.

const ORIGIN = 'https://api.planhat.com';
const KEY = 'planhat-recorded-token';
const DAY = 86400000;

const createPlanhatApi = () => {
  let calls = 0;
  const T0 = Date.now() - 300 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const oid = (n) => `5f${String(n).padStart(22, '0')}`;
  const companies = [];
  const addCompany = (k) => companies.push({ _id: oid(k), name: `Company ${k}`, externalId: `ext-${k}`, sourceId: null, status: k === 2 ? 'lost' : 'customer', phase: 'Onboarding', owner: oid(9001), coOwner: null, domains: [`company${k}.example`], tags: k === 1 ? ['enterprise'] : [], country: 'Sweden', city: 'Stockholm', web: `https://company${k}.example`, h: 7.5, csmScore: 4, mrr: 1000 + k, arr: (1000 + k) * 12, mrrTotal: 1000 + k, nrrTotal: 0, renewalDate: iso(T0 + 365 * DAY), custom: { Segment: 'Mid' }, createDate: iso(T0 + k * 3600000), lastUpdated: iso(T0 + DAY + k * 3600000) });
  for (let k = 1; k <= 1050; k += 1) addCompany(k);
  const endusers = [{ _id: oid(5001), companyId: oid(1), companyName: 'Company 1', email: 'ana@company1.example', firstName: 'Ana', lastName: 'Berg', name: 'Ana Berg', externalId: 'u-1', position: 'CTO', phone: null, primary: true, archived: false, tags: [], custom: {}, lastActive: iso(T0 + 20 * DAY), createDate: iso(T0) }];
  const licenses = [{ _id: oid(7001), companyId: oid(1), companyName: 'Company 1', externalId: 'lic-1', product: 'Platform', value: 12000, mrr: 1000, arr: 12000, currency: 'EUR', status: 'ongoing', renewalStatus: 'pending', autoRenews: true, noticePeriod: { unit: 'months', value: 3 }, fromDate: iso(T0), toDate: iso(T0 + 365 * DAY), custom: {} }];
  const users = [{ _id: oid(9001), firstName: 'Csm', lastName: 'One', nickName: 'csm1', email: 'csm@vendor.example', isHidden: false, removed: false, roles: ['admin'], createDate: iso(T0) }];
  const page = (rows, q) => {
    const sorted = q.get('sort') === '_id' ? [...rows].sort((a, b) => (a._id < b._id ? -1 : 1)) : rows;
    const limit = Math.min(Number(q.get('limit') || 100), 5000);
    const offset = Number(q.get('offset') || 0);
    return { json: sorted.slice(offset, offset + limit) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const rows = { '/companies': companies, '/endusers': endusers, '/licenses': licenses, '/users': users }[req.path];
    return rows ? page(rows, req.query) : { status: 404, json: { message: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => addCompany(1051) };
};

module.exports = { createPlanhatApi, ORIGIN };
