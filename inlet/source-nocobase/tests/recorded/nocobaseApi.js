'use strict';
// Recorded NocoBase HTTP API for the tests, written by hand in the shape of
// NocoBase's documentation (docs.nocobase.com, HTTP API and API keys); NOT
// captured from a real app. Every name in it is made up.
//
// Bearer API key on <app>/api. Resources are read with <collection>:list,
// which takes page, pageSize and sort and answers
// { data, meta: { count, page, pageSize, totalPage } }; collections:list takes
// paginate=false. Errors are { errors: [{ message }] }; one 429 on the way.

const ORIGIN = 'https://nocobase.example.com';
const KEY = 'nocobase_recorded_key';
const iso = (t) => new Date(t).toISOString();

const createNocobaseApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const base = { createdAt: iso(T0), updatedAt: iso(T0) };
  const users = [{ id: 1, nickname: 'Super Admin', username: 'nocobase', email: 'admin@acme.example', phone: null, ...base }];
  const roles = [{ name: 'admin', title: 'Admin', description: null, hidden: false, default: false, allowConfigure: true, allowNewMenu: true, strategy: { actions: ['create', 'view'] }, snippets: ['ui.*'], ...base }, { name: 'member', title: 'Member', description: null, hidden: false, default: true, allowConfigure: false, allowNewMenu: false, strategy: { actions: ['view'] }, snippets: [], ...base }];
  const collections = [{ name: 'orders', title: 'Orders', key: 'k1', template: 'general', hidden: false, inherit: false, autoGenId: true, sortable: true, ...base }];
  const orders = [];
  const add = (k) => orders.push({ id: k + 1, total: 10 + k, status: k % 2 ? 'paid' : 'open', customerId: 3, createdAt: iso(T0 + k * 60000), updatedAt: iso(T0 + k * 60000), createdById: 1, updatedById: 1 });
  for (let k = 0; k < 450; k += 1) add(k);
  const page = (rows, q) => {
    const size = Number(q.get('pageSize') || 20);
    const p = Number(q.get('page') || 1);
    return { json: { data: rows.slice((p - 1) * size, p * size), meta: { count: rows.length, page: p, pageSize: size, totalPage: Math.ceil(rows.length / size) } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ message: 'Your session has expired. Please sign in again.', code: 'INVALID_TOKEN' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Too many requests' }] } };
    if (req.path === '/api/auth:check') return { json: { data: users[0] } };
    if (req.path === '/api/collections:list') return { json: { data: collections } };
    const rows = { '/api/users:list': users, '/api/roles:list': roles, '/api/orders:list': orders }[req.path];
    if (rows) return page(rows, req.query);
    return { status: 404, json: { errors: [{ message: 'Not Found' }] } };
  };
  return { key: KEY, handler, advance: () => { add(450); orders[0].status = 'refunded'; } };
};

module.exports = { createNocobaseApi, ORIGIN };
