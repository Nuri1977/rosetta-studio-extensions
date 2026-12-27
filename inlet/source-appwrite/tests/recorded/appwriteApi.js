'use strict';
// Recorded Appwrite server API for the tests, written by hand in the shape of
// Appwrite's server REST API reference (appwrite.io/docs/references); NOT
// captured from a real project. Every user, database and function in it is
// made up.
//
// X-Appwrite-Project and X-Appwrite-Key headers. Lists answer { total, <list> }
// and take queries[] as JSON ({"method":"limit","values":[100]}).

const ORIGIN = 'https://fra.cloud.appwrite.example.com';
const PROJECT = 'acme-prod';
const KEY = 'standard_recorded_key';

const createAppwriteApi = () => {
  let calls = 0;
  const t = { $createdAt: '2026-10-01T10:00:00.000+00:00', $updatedAt: '2026-12-01T10:00:00.000+00:00' };
  const user = (k) => ({ $id: `u${String(k).padStart(5, '0')}`, ...t, name: `User ${k}`, registration: '2026-10-01T10:00:00.000+00:00', status: k % 15 !== 0, labels: k === 1 ? ['vip'] : [], passwordUpdate: '2026-10-01T10:00:00.000+00:00', email: `user${k}@example.com`, phone: '', emailVerification: k % 2 === 0, phoneVerification: false, mfa: false, prefs: {}, accessedAt: '2026-12-20T10:00:00.000+00:00' });
  const data = {
    '/v1/users': ['users', Array.from({ length: 250 }, (_, i) => user(i + 1))],
    '/v1/teams': ['teams', [{ $id: 't1', ...t, name: 'Admins', total: 2, prefs: {} }]],
    '/v1/databases': ['databases', [{ $id: 'main', ...t, name: 'Main', enabled: true }, { $id: 'logs', ...t, name: 'Logs', enabled: false }]],
    '/v1/databases/main/collections': ['collections', [{ $id: 'orders', ...t, $permissions: ['read("users")'], databaseId: 'main', name: 'Orders', enabled: true, documentSecurity: false, attributes: [{ key: 'total', type: 'double', status: 'available', required: true }], indexes: [] }, { $id: 'customers', ...t, $permissions: [], databaseId: 'main', name: 'Customers', enabled: true, documentSecurity: true, attributes: [], indexes: [{ key: 'email', type: 'unique', attributes: ['email'] }] }]],
    '/v1/databases/logs/collections': ['collections', []],
    '/v1/storage/buckets': ['buckets', [{ $id: 'avatars', ...t, $permissions: [], fileSecurity: false, name: 'Avatars', enabled: true, maximumFileSize: 5000000, allowedFileExtensions: ['png', 'jpg'], compression: 'gzip', encryption: true, antivirus: true }]],
    '/v1/functions': ['functions', [{ $id: 'f1', ...t, execute: [], name: 'nightly', enabled: true, live: true, logging: true, runtime: 'node-22', deployment: 'd9', schedule: '0 2 * * *', timeout: 15, entrypoint: 'src/main.js' }]],
  };
  const handler = (req) => {
    if (req.headers['x-appwrite-project'] !== PROJECT) return { status: 404, json: { message: 'Project with the requested ID could not be found.', code: 404, type: 'project_not_found' } };
    if (req.headers['x-appwrite-key'] !== KEY) return { status: 401, json: { message: 'The current user or API key does not have the required scopes to access the requested resource.', code: 401, type: 'general_unauthorized_scope' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { message: 'Server Error', code: 503 } };
    const d = data[req.path];
    if (!d) return { status: 404, json: { message: 'Route not found.', code: 404, type: 'general_route_not_found' } };
    let limit = 25;
    let offset = 0;
    for (const [k, v] of req.query.entries()) {
      if (!/^queries\[\d*\]$/.test(k)) continue;
      const q = JSON.parse(v);
      if (q.method === 'limit') [limit] = q.values;
      if (q.method === 'offset') [offset] = q.values;
    }
    return { json: { total: d[1].length, [d[0]]: d[1].slice(offset, offset + limit) } };
  };
  const advance = () => { data['/v1/users'][1].push(user(251)); data['/v1/users'][1][0].status = false; };
  return { handler, project: PROJECT, key: KEY, advance };
};

module.exports = { createAppwriteApi, ORIGIN };
