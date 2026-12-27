'use strict';
// Recorded FusionAuth REST API for the tests, written by hand in the shape of
// FusionAuth's API documentation (fusionauth.io/docs/apis); NOT captured from
// a real instance. Every name, address and ID in it is made up.
//
// The API key goes bare in the Authorization header. Searches page with
// numberOfResults and startRow; the log searches take start in epoch
// milliseconds. Times are epoch milliseconds.

const ORIGIN = 'https://auth.example.com';
const KEY = 'fa-recorded-key';

const createFusionauthApi = () => {
  let calls = 0;
  const ms = (day) => Date.UTC(2026, 11, day, 10, 0, 0);
  const T = 'aaaaaaaa-0000-0000-0000-000000000001';
  const tenants = [{ id: T, name: 'Default', issuer: 'auth.example.com', state: 'Active', insertInstant: ms(1), lastUpdateInstant: ms(2), data: {} }];
  const applications = [{ id: 'app-1', name: 'Pied Piper', tenantId: T, active: true, state: 'Active', verifyRegistration: false, roles: [{ id: 'r-1', name: 'admin', isDefault: false, isSuperRole: true }], insertInstant: ms(1), lastUpdateInstant: ms(1), data: {} }];
  const groups = [{ id: 'grp-1', name: 'Staff', tenantId: T, roles: { 'app-1': [{ id: 'r-1', name: 'admin' }] }, insertInstant: ms(1), lastUpdateInstant: ms(1), data: {} }];
  const user = (k) => ({ id: `u-${String(k).padStart(3, '0')}`, tenantId: T, email: `user${k}@example.com`, username: k === 1 ? 'richard' : undefined, firstName: `First${k}`, lastName: 'Example', fullName: `First${k} Example`, active: true, verified: k % 2 === 1, passwordChangeRequired: false, timezone: 'Europe/Berlin', preferredLanguages: ['en'], insertInstant: ms(1) + k, lastUpdateInstant: ms(2) + k, lastLoginInstant: ms(3), twoFactor: { methods: k === 1 ? [{ id: 'tf', method: 'authenticator' }] : [] }, registrations: [{ applicationId: 'app-1', roles: ['admin'], username: '', verified: true }], memberships: [{ groupId: 'grp-1' }], data: {} });
  const users = Array.from({ length: 150 }, (_, k) => user(k + 1));
  const audit = [1, 2].map((k) => ({ id: k, insertInstant: ms(k + 3), insertUser: 'admin@example.com', message: `Updated the application ${k}`, reason: '', data: { oldValue: {}, newValue: {} } }));
  const logins = [{ applicationId: 'app-1', applicationName: 'Pied Piper', instant: ms(4), ipAddress: '192.0.2.1', loginId: 'user1@example.com', userId: 'u-001', location: { city: 'Berlin', country: 'DE' } }, { instant: ms(5), ipAddress: '192.0.2.2', loginId: 'user2@example.com', userId: 'u-002' }];
  const events = [{ id: 1, insertInstant: ms(4), type: 'SMTP', message: 'Failed to send an email' }];
  const page = (list, req) => {
    const from = Number(req.query.get('startRow') || 0);
    const n = Number(req.query.get('numberOfResults') || 25);
    const since = Number(req.query.get('start') || 0);
    const pick = list.filter((r) => (r.insertInstant ?? r.instant) >= since);
    return pick.slice(from, from + n);
  };
  const handler = (req) => {
    if (req.headers.authorization !== KEY) return { status: 401, text: '' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    if (req.path === '/api/tenant') return { json: { tenants } };
    if (req.path === '/api/application') return { json: { applications } };
    if (req.path === '/api/group') return { json: { groups } };
    if (req.path === '/api/user/search') {
      if (req.query.get('queryString') !== '*') return { status: 400, json: { fieldErrors: { queryString: [{ code: '[blank]queryString', message: 'You must specify a search.' }] } } };
      return { json: { total: users.length, users: page(users, req) } };
    }
    if (req.path === '/api/system/audit-log/search') return { json: { total: audit.length, auditLogs: page(audit, req) } };
    if (req.path === '/api/system/login-record/search') return { json: { total: logins.length, logins: page(logins, req) } };
    if (req.path === '/api/system/event-log/search') return { json: { total: events.length, eventLogs: page(events, req) } };
    return { status: 404, text: '' };
  };
  const advance = () => { audit.push({ id: 3, insertInstant: ms(8), insertUser: 'admin@example.com', message: 'Deleted a user', reason: 'GDPR request', data: {} }); users.push(user(151)); };
  return { handler, key: KEY, advance };
};

module.exports = { createFusionauthApi, ORIGIN };
