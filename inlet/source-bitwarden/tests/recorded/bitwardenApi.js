'use strict';
// Recorded Bitwarden Public API and identity server for the tests, written by
// hand in the shape of Bitwarden's Public API documentation
// (bitwarden.com/help/public-api); NOT captured from a real organization.
// Every record in it is made up.
//
// The organization API key is traded at identity.bitwarden.com/connect/token
// (client_credentials, scope api.organization). Lists answer
// { object: "list", data, continuationToken }; only events are paged, with
// continuationToken, newest first, and take start and end.

const CLIENT_ID = 'organization.0d3b1d2e-recorded';
const CLIENT_SECRET = 'bitwardenRecordedSecret';

const createBitwardenApi = () => {
  let calls = 0;
  const issued = new Set();
  const identity = (req) => {
    if (req.method !== 'POST' || req.path !== '/connect/token') return { status: 404, text: 'Not Found' };
    const b = req.body || {};
    if (b.grant_type !== 'client_credentials' || b.scope !== 'api.organization') return { status: 400, json: { error: 'invalid_scope' } };
    if (b.client_id !== CLIENT_ID || b.client_secret !== CLIENT_SECRET) return { status: 400, json: { error: 'invalid_client' } };
    const access = `bw-access-${issued.size + 1}`;
    issued.add(access);
    return { json: { access_token: access, expires_in: 3600, token_type: 'Bearer', scope: 'api.organization' } };
  };
  const list = (data, continuationToken = null) => ({ json: { object: 'list', data, continuationToken } });
  const ev = (date, type, extra) => ({ object: 'event', type, itemId: null, collectionId: null, groupId: null, policyId: null, memberId: null, actingUserId: 'u-1', date, device: 9, ipAddress: '192.0.2.10', ...extra });
  const events = [ev('2026-12-20T09:00:00.000Z', 1000), ev('2026-12-20T10:00:00.000Z', 1100, { itemId: 'i-1' }), ev('2026-12-21T08:00:00.000Z', 1500, { memberId: 'm-2' })];
  const data = {
    '/public/members': [{ object: 'member', id: 'm-1', userId: 'u-1', name: 'Owner', email: 'owner@example.com', twoFactorEnabled: true, status: 2, type: 0, externalId: null, resetPasswordEnrolled: false, collections: [] }, { object: 'member', id: 'm-2', userId: 'u-2', name: 'Dev', email: 'dev@example.com', twoFactorEnabled: false, status: 2, type: 2, externalId: 'ext-2', resetPasswordEnrolled: true, collections: [{ id: 'c-1', readOnly: false }] }],
    '/public/groups': [{ object: 'group', id: 'g-1', name: 'Engineering', externalId: null, collections: [{ id: 'c-1', readOnly: false, hidePasswords: false, manage: false }] }],
    '/public/collections': [{ object: 'collection', id: 'c-1', externalId: null, groups: [{ id: 'g-1', readOnly: false }] }],
    '/public/policies': [{ object: 'policy', id: 'p-1', type: 0, enabled: true, data: null }],
  };
  const api = (req) => {
    if (!issued.has(String(req.headers.authorization || '').replace(/^Bearer /, ''))) return { status: 401, json: { message: 'Unauthorized.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    if (req.path === '/public/events') {
      const start = req.query.get('start');
      const sorted = events.filter((e) => !start || Date.parse(e.date) >= Date.parse(start)).sort((a, b) => b.date.localeCompare(a.date));
      const at = Number(req.query.get('continuationToken') || 0);
      return list(sorted.slice(at, at + 2), at + 2 < sorted.length ? String(at + 2) : null);
    }
    if (data[req.path]) return list(data[req.path]);
    return { status: 404, json: { message: 'Resource not found.' } };
  };
  const advance = () => { events.push(ev('2026-12-22T08:00:00.000Z', 1700, { policyId: 'p-1' })); data['/public/members'][1].status = 1; };
  return { identity, api, clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, advance };
};

module.exports = { createBitwardenApi };
