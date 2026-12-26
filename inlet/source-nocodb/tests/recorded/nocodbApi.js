'use strict';
// Recorded NocoDB REST API (v2) for the tests, written by hand in the shape of
// NocoDB's API reference (data-apis-v2.nocodb.com, meta-apis-v2.nocodb.com);
// NOT captured from a real workspace. Every name in it is made up.
//
// xc-token header on https://app.nocodb.com/api/v2. Bases and tables answer
// { list, pageInfo }; records answer { list, pageInfo: { totalRows, page,
// pageSize, isFirstPage, isLastPage } } and take limit and offset. Errors are
// { msg }; one 429.

const ORIGIN = 'https://app.nocodb.com';
const KEY = 'nocodb_recorded_token';
const HOUR = 3600000;
const ts = (t) => `${new Date(t).toISOString().slice(0, 19).replace('T', ' ')}+00:00`;

const createNocoDbApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 9, 1);
  const bases = [{ id: 'p_sales', title: 'Sales', description: null, type: 'database', status: null, created_at: ts(T0), updated_at: ts(T0) }, { id: 'p_hr', title: 'HR', description: null, type: 'database', status: null, created_at: ts(T0), updated_at: ts(T0) }];
  const tables = { p_sales: [{ id: 'm_deals', base_id: 'p_sales', title: 'Deals', table_name: 'nc_deals', type: 'table', enabled: true, order: 1, created_at: ts(T0), updated_at: ts(T0) }, { id: 'm_people', base_id: 'p_sales', title: 'People', table_name: 'nc_people', type: 'table', enabled: true, order: 2, created_at: ts(T0), updated_at: ts(T0) }], p_hr: [{ id: 'm_staff', base_id: 'p_hr', title: 'Staff', table_name: 'nc_staff', type: 'table', enabled: true, order: 1, created_at: ts(T0), updated_at: ts(T0) }] };
  const records = { m_deals: [], m_people: [{ Id: 1, Name: 'Pat', CreatedAt: ts(T0), UpdatedAt: ts(T0) }], m_staff: [{ Id: 1, Name: 'Sam', CreatedAt: ts(T0), UpdatedAt: ts(T0) }] };
  const addDeal = (k) => records.m_deals.push({ Id: k + 1, Title: `Deal ${k}`, Amount: 100 + k, Stage: k % 2 ? 'Won' : 'Open', Tags: k % 5 ? null : 'vip,renewal', CreatedAt: ts(T0 + k * HOUR), UpdatedAt: ts(T0 + k * HOUR) });
  for (let k = 0; k < 250; k += 1) addDeal(k);
  const handler = (req) => {
    if (req.headers['xc-token'] !== KEY) return { status: 401, json: { msg: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { msg: 'Too many requests' } };
    if (req.path === '/api/v2/meta/bases/') return { json: { list: bases, pageInfo: { isLastPage: true } } };
    let m = req.path.match(/^\/api\/v2\/meta\/bases\/([^/]+)\/tables$/);
    if (m && tables[m[1]]) return { json: { list: tables[m[1]], pageInfo: { isLastPage: true } } };
    m = req.path.match(/^\/api\/v2\/tables\/([^/]+)\/records$/);
    if (m && records[m[1]]) {
      const limit = Number(req.query.get('limit') || 25);
      const offset = Number(req.query.get('offset') || 0);
      const all = records[m[1]];
      return { json: { list: all.slice(offset, offset + limit), pageInfo: { totalRows: all.length, page: Math.floor(offset / limit) + 1, pageSize: limit, isFirstPage: offset === 0, isLastPage: offset + limit >= all.length } } };
    }
    return { status: 404, json: { msg: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => addDeal(250) };
};

module.exports = { createNocoDbApi, ORIGIN };
