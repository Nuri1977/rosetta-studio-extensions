'use strict';
// Recorded Split Admin API v2 for the tests, written by hand in the shape of
// Split's API documentation (docs.split.io/reference); NOT captured from a
// real account. Every name in it is made up.
//
// Bearer Admin API key. Paged lists are { objects, offset, limit, totalCount }
// and take limit and offset; environments and traffic types are plain arrays.
// Times are milliseconds. Errors are { code, message }.

const ORIGIN = 'https://api.split.io';
const KEY = 'split_admin_recorded';

const createSplitApi = () => {
  let calls = 0;
  const ms = (d) => Date.UTC(2026, 9, d, 8);
  const tt = (ws) => ({ id: `tt-${ws}`, name: 'user', displayAttributeId: 'email' });
  const flag = (ws, k) => ({ id: `fl-${ws}-${k}`, name: `flag_${k}`, description: '', trafficType: { id: `tt-${ws}`, name: 'user' }, rolloutStatus: { id: 'r1', name: k % 4 ? 'Ramping' : 'Killed' }, tags: k === 1 ? [{ name: 'checkout' }] : [], creationTime: ms(1 + (k % 20)), rolloutStatusTimestamp: ms(2 + (k % 20)) });
  const flags = { ws1: Array.from({ length: 60 }, (_, k) => flag('ws1', k + 1)), ws2: [flag('ws2', 1), flag('ws2', 2)] };
  const envs = { ws1: [{ id: 'env-1p', name: 'Production', production: true }, { id: 'env-1s', name: 'Staging', production: false }], ws2: [{ id: 'env-2p', name: 'Production', production: true }, { id: 'env-2s', name: 'Staging', production: false }] };
  const segs = { ws1: [{ name: 'beta_users', description: 'Beta', trafficType: { id: 'tt-ws1', name: 'user' }, tag: [], creationTime: ms(3) }, { name: 'employees', description: '', trafficType: { id: 'tt-ws1', name: 'user' }, tag: [], creationTime: ms(4) }], ws2: [] };
  const page = (all, req) => {
    const lim = Number(req.query.get('limit') || 20);
    const off = Number(req.query.get('offset') || 0);
    return { json: { objects: all.slice(off, off + lim), offset: off, limit: lim, totalCount: all.length } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { code: 401, message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 429, message: 'Rate limit exceeded' } };
    const base = '/internal/api/v2';
    if (req.path === `${base}/workspaces`) return page([{ id: 'ws1', name: 'Default', type: 'workspace', requiresTitleAndComments: false }, { id: 'ws2', name: 'Mobile', type: 'workspace', requiresTitleAndComments: true }], req);
    const m = req.path.slice(base.length).match(/^\/(environments|splits|segments|trafficTypes)\/ws\/(ws\d)$/);
    if (!m || !flags[m[2]]) return { status: 404, json: { code: 404, message: 'Not found' } };
    if (m[1] === 'environments') return { json: envs[m[2]] };
    if (m[1] === 'trafficTypes') return { json: [tt(m[2])] };
    if (m[1] === 'splits') return page(flags[m[2]], req);
    return page(segs[m[2]], req);
  };
  const advance = () => { flags.ws2.push(flag('ws2', 3)); envs.ws1.push({ id: 'env-1d', name: 'Dev', production: false }); };
  return { handler, key: KEY, advance };
};

module.exports = { createSplitApi, ORIGIN };
