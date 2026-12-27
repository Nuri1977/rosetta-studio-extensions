'use strict';
// Recorded Turso Platform API v1 for the tests, written by hand in the shape of
// Turso's API documentation (docs.turso.tech/api-reference); NOT captured from
// a real account. Every name and ID in it is made up.
//
// Bearer token. Audit logs page with page and page_size; the other lists come
// whole. Errors are { error }.

const ORIGIN = 'https://api.turso.tech';
const KEY = 'turso_recorded';

const createTursoApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00Z`;
  const log = (k) => ({ code: k % 3 ? 'db-create' : 'member-add', message: `Event ${k}`, origin: 'cli', author: `user${k % 4}`, created_at: `2026-10-01T08:${String(Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}Z`, data: { k } });
  const logs = Array.from({ length: 101 }, (_, k) => log(k + 1));
  const dbs = [1, 2, 3].map((k) => ({ Name: `db-${k}`, DbId: `0000000${k}-aaaa-bbbb-cccc-000000000000`, Hostname: `db-${k}-acme.turso.io`, group: k === 3 ? 'eu' : 'default', primaryRegion: k === 3 ? 'fra' : 'ams', regions: k === 3 ? ['fra'] : ['ams', 'lhr'], type: 'logical', version: '0.24.32', is_schema: false, schema: '', archived: false, allow_attach: k === 1, block_reads: false, block_writes: k === 2, sleeping: false, delete_protection: false }));
  const groups = [{ uuid: 'g-1', name: 'default', version: '0.24.32', primary: 'ams', locations: ['ams', 'lhr'], archived: false, delete_protection: true }, { uuid: 'g-2', name: 'eu', version: '0.24.32', primary: 'fra', locations: ['fra'], archived: false, delete_protection: false }];
  const members = [{ username: 'owner', email: 'owner@example.com', role: 'owner' }, { username: 'dev1', email: 'dev1@example.com', role: 'member' }];
  const invites = [{ ID: 7, Email: 'new@example.com', Role: 'member', Accepted: false, OrganizationID: 1, Token: 'secret-invite', CreatedAt: t(5), UpdatedAt: t(5), DeletedAt: null }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'token is invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'rate limited' } };
    const p = '/v1/organizations/acme';
    if (req.path === p) return { json: { organization: { name: 'acme', slug: 'acme', type: 'team' } } };
    if (req.path === `${p}/databases`) return { json: { databases: dbs } };
    if (req.path === `${p}/groups`) return { json: { groups } };
    if (req.path === `${p}/members`) return { json: { members } };
    if (req.path === `${p}/invites`) return { json: { invites } };
    if (req.path === `${p}/audit-logs`) {
      const size = Number(req.query.get('page_size') || 10); const page = Number(req.query.get('page') || 1);
      return { json: { audit_logs: logs.slice((page - 1) * size, page * size), pagination: { page, page_size: size, total_pages: Math.ceil(logs.length / size), total_rows: logs.length } } };
    }
    return { status: 404, json: { error: 'not found' } };
  };
  const advance = () => { logs.push(log(102)); dbs.push({ ...dbs[0], Name: 'db-4', DbId: '00000004-aaaa-bbbb-cccc-000000000000', Hostname: 'db-4-acme.turso.io' }); members.push({ username: 'dev2', email: 'dev2@example.com', role: 'member' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createTursoApi, ORIGIN };
