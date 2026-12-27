'use strict';
// Recorded Nextcloud OCS API for the tests, written by hand in the shape of the
// Nextcloud developer manual (OCS user provisioning, sharing and user status
// APIs); NOT captured from a real server. Every name and address is made up.
//
// Basic auth with an app password and the OCS-APIRequest header. Answers are
// { ocs: { meta, data } }; users/details gives an object keyed by user id and
// pages with ?limit and ?offset. lastLogin is in milliseconds, stime in seconds.

const ORIGIN = 'https://cloud.example.com';
const USER = 'admin';
const PASS = 'Abcde-Fghij-Klmno-Pqrst-Uvwxy';

const createNextcloudApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 10, 1);
  const user = (k) => ({ id: `user${k}`, enabled: true, storageLocation: `/var/www/data/user${k}`, lastLogin: T0 + k * 3600 * 1000, backend: 'Database', subadmin: [], quota: { free: 1000, used: k * 1024, total: 1000 + k * 1024, relative: 0.5, quota: 'none' }, email: `user${k}@example.com`, displayname: `User ${k}`, language: 'en', locale: '', groups: k % 2 ? ['staff'] : ['staff', 'admin'] });
  const users = Array.from({ length: 120 }, (_, k) => user(k + 1));
  const groups = [{ id: 'admin', displayname: 'admin', usercount: 60, disabled: 0, canAdd: true, canRemove: true }, { id: 'staff', displayname: 'Staff', usercount: 120, disabled: 0, canAdd: true, canRemove: true }];
  const shares = [{ id: '11', share_type: 3, uid_owner: 'admin', displayname_owner: 'Admin', permissions: 1, stime: T0 / 1000, parent: null, expiration: '2027-01-31 00:00:00', token: 'not-read', uid_file_owner: 'admin', note: '', label: 'Budget', path: '/Budget.xlsx', item_type: 'file', mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', file_target: '/Budget.xlsx', share_with: null, share_with_displayname: null, url: 'https://cloud.example.com/s/abc', hide_download: 0 }];
  const statuses = [{ userId: 'user1', message: 'In a meeting', icon: '📅', clearAt: Math.floor(T0 / 1000) + 3600, status: 'dnd' }];
  const ok = (data) => ({ json: { ocs: { meta: { status: 'ok', statuscode: 200, message: 'OK' }, data } } });
  const handler = (req) => {
    const auth = `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`;
    if (req.headers.authorization !== auth) return { status: 401, json: { ocs: { meta: { status: 'failure', statuscode: 997, message: 'Current user is not logged in' }, data: [] } } };
    if (req.headers['ocs-apirequest'] !== 'true' || req.query.get('format') !== 'json') return { status: 400, json: { message: 'CSRF check failed' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { ocs: { meta: { status: 'failure', statuscode: 429, message: 'Reached maximum delay' }, data: [] } } };
    const p = req.path.replace('/ocs/v2.php', '');
    const lim = Number(req.query.get('limit') || 1000); const off = Number(req.query.get('offset') || 0);
    if (p === '/cloud/user') return ok({ id: USER, displayname: 'Admin' });
    if (p === '/cloud/users/details') return ok({ users: Object.fromEntries(users.slice(off, off + lim).map((u) => [u.id, u])) });
    if (p === '/cloud/groups/details') return ok({ groups: groups.slice(off, off + lim) });
    if (p === '/apps/files_sharing/api/v1/shares') return ok(shares);
    if (p === '/apps/user_status/api/v1/statuses') return ok(statuses);
    return { status: 404, json: { ocs: { meta: { status: 'failure', statuscode: 404, message: 'Invalid query' }, data: [] } } };
  };
  const advance = () => {
    users.push(user(121));
    users[0] = { ...users[0], enabled: false };
    statuses.push({ userId: 'user2', message: null, icon: null, clearAt: null, status: 'away' });
  };
  return { handler, user: USER, pass: PASS, advance };
};

module.exports = { createNextcloudApi, ORIGIN };
