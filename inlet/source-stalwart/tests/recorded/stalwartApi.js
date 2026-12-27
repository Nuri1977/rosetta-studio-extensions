'use strict';
// Recorded Stalwart Mail Server management API for the tests, written by hand
// in the shape of Stalwart's documentation (stalw.art/docs, management API);
// NOT captured from a real server. Every name in it is made up.
//
// HTTP Basic (an admin, or an API key name and secret) on <server>/api.
// /principal takes types, page and limit and answers
// { data: { items, total } }. Errors are { error, details }; one 429.

const ORIGIN = 'https://mail.example.com';
const USER = 'admin';
const PASS = 'stalwart_recorded_secret';

const createStalwartApi = () => {
  let calls = 0;
  const all = [];
  let id = 0;
  const add = (o) => { id += 1; all.push({ id, description: null, emails: [], ...o }); };
  for (let k = 0; k < 230; k += 1) add({ type: 'individual', name: `user${k}`, description: `User ${k}`, emails: [`user${k}@acme.example`], quota: 1073741824, usedQuota: k * 1000, memberOf: k % 2 ? ['staff'] : [], roles: ['user'], lists: [], enabledPermissions: [], disabledPermissions: [] });
  add({ type: 'group', name: 'staff', emails: ['staff@acme.example'], members: ['user1', 'user3'], memberOf: [], roles: ['user'] });
  add({ type: 'list', name: 'all', emails: ['all@acme.example'], members: ['staff'], externalMembers: ['friend@other.example'] });
  add({ type: 'domain', name: 'acme.example', description: 'Main domain' });
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 401, json: { type: 'about:blank', status: 401, title: 'Unauthorized', detail: 'You have to authenticate first.', error: 'unauthorized', details: 'You have to authenticate first.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'tooManyRequests', details: 'Too many requests' } };
    if (req.path !== '/api/principal') return { status: 404, json: { error: 'notFound', details: 'Not found' } };
    const types = (req.query.get('types') || '').split(',').filter(Boolean);
    const rows = types.length ? all.filter((p) => types.includes(p.type)) : all;
    const limit = Number(req.query.get('limit') || 0) || rows.length;
    const page = Number(req.query.get('page') || 1);
    return { json: { data: { items: rows.slice((page - 1) * limit, page * limit), total: rows.length } } };
  };
  return { user: USER, pass: PASS, handler, advance: () => { add({ type: 'individual', name: 'newbie', emails: ['newbie@acme.example'], quota: 0, usedQuota: 0, memberOf: [], roles: ['user'], lists: [], enabledPermissions: [], disabledPermissions: [] }); all[0].usedQuota = 999; } };
};

module.exports = { createStalwartApi, ORIGIN };
