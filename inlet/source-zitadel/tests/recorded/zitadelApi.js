'use strict';
// Recorded ZITADEL APIs for the tests, written by hand in the shape of
// ZITADEL's API reference (zitadel.com/docs/apis/introduction: the v2 user and
// organization services and the management API); NOT captured from a real
// instance. Every user, project and app in it is made up.
//
// Bearer personal access token. Searches are POSTs with { query: { offset,
// limit, asc } } and answer { details: { totalResult }, result }.

const ORIGIN = 'https://acme.zitadel.example.com';
const KEY = 'zitadel_recorded_pat';

const createZitadelApi = () => {
  let calls = 0;
  const det = (k) => ({ sequence: String(k), creationDate: '2026-10-01T10:00:00.123456Z', changeDate: '2026-12-01T10:00:00Z', resourceOwner: '2900000000000000001' });
  const user = (k) => (k % 25 ? { userId: `31${String(k).padStart(16, '0')}`, details: det(k), state: 'USER_STATE_ACTIVE', username: `user${k}`, loginNames: [`user${k}@acme.zitadel.example.com`], preferredLoginName: `user${k}@acme.zitadel.example.com`, human: { profile: { givenName: `First${k}`, familyName: `Last${k}`, displayName: `First${k} Last${k}`, preferredLanguage: 'en' }, email: { email: `user${k}@example.com`, isVerified: k % 3 !== 0 }, passwordChanged: '2026-11-01T10:00:00Z' } } : { userId: `31${String(k).padStart(16, '0')}`, details: det(k), state: 'USER_STATE_ACTIVE', username: `svc${k}`, loginNames: [`svc${k}`], preferredLoginName: `svc${k}`, machine: { name: `Service ${k}`, description: 'Inlet' } });
  const data = {
    '/v2/users': Array.from({ length: 230 }, (_, i) => user(i + 1)),
    '/v2/organizations/_search': [{ id: '2900000000000000001', details: det(1), state: 'ORGANIZATION_STATE_ACTIVE', name: 'Acme', primaryDomain: 'acme.zitadel.example.com' }],
    '/management/v1/projects/_search': [{ id: 'p-1', details: det(2), name: 'Portal', state: 'PROJECT_STATE_ACTIVE', projectRoleAssertion: true, projectRoleCheck: false, hasProjectCheck: false, privateLabelingSetting: 'PRIVATE_LABELING_SETTING_UNSPECIFIED' }, { id: 'p-2', details: det(3), name: 'Internal', state: 'PROJECT_STATE_INACTIVE', projectRoleAssertion: false, projectRoleCheck: false, hasProjectCheck: false, privateLabelingSetting: 'PRIVATE_LABELING_SETTING_UNSPECIFIED' }],
    '/management/v1/projects/p-1/apps/_search': [{ id: 'a-1', details: det(4), state: 'APP_STATE_ACTIVE', name: 'web', oidcConfig: { redirectUris: ['https://portal.example.com/cb'], responseTypes: ['OIDC_RESPONSE_TYPE_CODE'], appType: 'OIDC_APP_TYPE_WEB', authMethodType: 'OIDC_AUTH_METHOD_TYPE_NONE', clientId: '3100@portal' } }, { id: 'a-2', details: det(5), state: 'APP_STATE_ACTIVE', name: 'api', apiConfig: { clientId: '3101@portal', authMethodType: 'API_AUTH_METHOD_TYPE_PRIVATE_KEY_JWT' } }],
    '/management/v1/projects/p-2/apps/_search': [],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { code: 16, message: 'Errors.Token.Invalid (AUTH-7fs1e)', details: [] } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { code: 14, message: 'unavailable' } };
    if (req.path === '/auth/v1/users/me' && req.method === 'GET') return { json: { user: { id: 'svc', userName: 'inlet', preferredLoginName: 'inlet' } } };
    const rows = data[req.path];
    if (!rows || req.method !== 'POST') return { status: 404, json: { code: 5, message: 'Not Found' } };
    const q = (req.body && req.body.query) || {};
    const offset = Number(q.offset || 0);
    const limit = Number(q.limit || 1000);
    return { json: { details: { totalResult: String(rows.length), timestamp: '2026-12-27T10:00:00Z' }, result: rows.slice(offset, offset + limit) } };
  };
  const advance = () => { data['/v2/users'].push(user(231)); data['/v2/users'][0].state = 'USER_STATE_LOCKED'; };
  return { handler, key: KEY, advance };
};

module.exports = { createZitadelApi, ORIGIN };
